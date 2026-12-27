/**
 * Builds the Pokémon Champions data the app reads:
 *
 *   data/champions/dex.json   what is in the game: Pokémon, moves, items,
 *                             abilities and learnsets (Pokémon Showdown)
 *   data/champions/meta.json  how it is being played: usage, win rates, tiers,
 *                             builds and cores (Limitless)
 *   data/champions/teams.json best teams, overall and for each Pokémon
 *   data/champions/version.json  content hash, so the app knows when to update
 *   data/champions/roster.json   PokéAPI ids of everyone in the game, small
 *                                enough to ship inside the app's code
 *
 * Runs twice a month in .github/workflows/champions-data.yml, or locally with
 * `npm run champions:build`. Nothing is written unless the result looks sane.
 *
 * Flags:
 *   --out <dir>   output directory (default: data/champions)
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { gzipSync } from "node:zlib";
import { aggregate } from "./aggregate.mjs";
import { mapPool, request } from "./http.mjs";
import { createCatalogMatcher, toId } from "./ids.mjs";
import { collectTournaments } from "./limitless.mjs";
import { loadShowdown } from "./showdown.mjs";

const SCHEMA_VERSION = 1;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CATALOG = path.join(ROOT, "public", "data", "catalog.json");
const CACHE_DIR = path.join(ROOT, ".next", "cache", "champions-data");
const ITEM_SPRITES = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items";
const STATS = ["hp", "atk", "def", "spa", "spd", "spe"];

const { values: flags } = parseArgs({
  options: {
    out: { type: "string", default: path.join(ROOT, "data", "champions") },
  },
});

async function readCatalog() {
  try {
    return JSON.parse(await readFile(CATALOG, "utf8")).pokemon;
  } catch {
    throw new Error("public/data/catalog.json not found — run `npm run data:build` first.");
  }
}

async function buildDex(catalog) {
  const showdown = await loadShowdown();
  const { pokedex, speciesIds, learnsets } = showdown;
  const match = createCatalogMatcher(catalog, pokedex);

  const legal = new Set(speciesIds);

  // Pokémon ----------------------------------------------------------------
  const unmatched = [];
  const learned = new Set();
  const species = {};
  for (const id of speciesIds) {
    const source = pokedex[id];
    const entry = match(id);
    if (!entry) {
      unmatched.push(id);
      continue;
    }
    const baseId = toId(source.baseSpecies ?? source.name);
    // "Mega", "Mega-X", "F-Mega" (Meowstic), "Curly-Mega" (Tatsugiri)…
    const isMega = /(^|-)mega\b/i.test(source.forme ?? "");
    const learnset = Object.keys(learnsets[id]?.learnset ?? {}).filter((move) => showdown.moves[move]);
    learnset.forEach((move) => learned.add(move));

    species[id] = {
      id: entry.id,
      slug: entry.name,
      name: entry.displayName,
      num: source.num,
      types: source.types.map(toId),
      stats: STATS.map((stat) => source.baseStats[stat]),
      abilities: [...new Set(Object.values(source.abilities).map(toId))],
      weight: source.weightkg,
      sprites: entry.sprites,
      // Floette isn't in the game, only Eternal Floette is.
      ...(baseId !== id && legal.has(baseId) ? { base: baseId } : {}),
      ...(isMega ? { mega: true } : {}),
      ...(source.battleOnly && !isMega ? { battleOnly: true } : {}),
      ...(learnset.length > 0 ? { moves: learnset } : {}),
    };
  }
  if (unmatched.length > 0) {
    throw new Error(`No PokéAPI match for: ${unmatched.join(", ")} (add them to SLUG_OVERRIDES in ids.mjs)`);
  }

  // Megas belong to the exact form that holds the stone (e.g. Meowstic ♀).
  for (const [stone, item] of Object.entries(showdown.items)) {
    for (const [from, to] of Object.entries(item.megaStone ?? {})) {
      if (!species[to] || !species[from]) continue;
      species[to].base = from;
      species[to].stone = stone;
    }
  }

  // Same Pokémon in another color or shape: folded into its base everywhere.
  for (const entry of Object.values(species)) {
    const base = species[entry.base];
    if (!base || entry.mega || entry.battleOnly) continue;
    const body = (from) => JSON.stringify([from.types, from.stats, from.abilities]);
    if (body(entry) === body(base)) entry.cosmetic = true;
  }

  // Moves, abilities, items --------------------------------------------------
  const moveIds = [...learned].sort();
  const moveIndex = new Map(moveIds.map((id, index) => [id, index]));
  for (const entry of Object.values(species)) {
    if (entry.moves) entry.moves = entry.moves.map((id) => moveIndex.get(id)).sort((a, b) => a - b);
  }
  const moves = Object.fromEntries(moveIds.map((id) => [id, showdown.moves[id]]));

  const abilityNames = new Map(
    Object.values(pokedex).flatMap((entry) =>
      Object.values(entry.abilities ?? {}).map((name) => [toId(name), name]),
    ),
  );
  const abilityIds = [...new Set(Object.values(species).flatMap((entry) => entry.abilities))].sort();
  const abilities = Object.fromEntries(
    abilityIds.map((id) => [
      id,
      { name: abilityNames.get(id), description: showdown.describe(showdown.abilityText[id]) },
    ]),
  );

  const itemEntries = Object.entries(showdown.items).sort(([a], [b]) => a.localeCompare(b));
  const hasSprite = await mapPool(
    itemEntries,
    async ([, item]) => (await request(`${ITEM_SPRITES}/${item.sprite}.png`, { method: "HEAD" })).ok,
    16,
  );
  const items = Object.fromEntries(
    itemEntries.map(([id, item], index) => {
      const mega = item.megaStone
        ? Object.fromEntries(Object.entries(item.megaStone).filter(([, to]) => species[to]))
        : null;
      return [
        id,
        {
          name: item.name,
          description: item.description,
          sprite: hasSprite[index] ? item.sprite : null,
          ...(mega && Object.keys(mega).length > 0 ? { megaStone: mega } : {}),
        },
      ];
    }),
  );
  const withoutSprite = itemEntries.filter((_, index) => !hasSprite[index]).map(([id]) => id);
  if (withoutSprite.length > 0) console.warn(`  ! items without a sprite: ${withoutSprite.join(", ")}`);

  return { species, moves, abilities, items };
}

/** What limitless.mjs needs to read team lists. */
function createResolver(dex) {
  const cosmetic = new Map();
  return {
    items: dex.items,
    moves: dex.moves,
    abilitiesOf: (id) => dex.species[id]?.abilities ?? [],
    resolveSpecies(id) {
      const listed = dex.species[id];
      if (listed) return listed.mega || listed.cosmetic || listed.battleOnly ? listed.base : id;
      // Colors and patterns ("vivillonfancy") count as the form they start with.
      if (!cosmetic.has(id)) {
        const base = Object.keys(dex.species)
          .filter((candidate) => !dex.species[candidate].mega && id.startsWith(candidate))
          .sort((a, b) => b.length - a.length)[0];
        cosmetic.set(id, base ?? null);
      }
      return cosmetic.get(id);
    },
  };
}

/** A broken source must stop the update, not reach the app. */
function assertSane(dex, meta) {
  const problems = [];
  const count = (table) => Object.keys(table).length;
  if (count(dex.species) < 200) problems.push(`only ${count(dex.species)} Pokémon`);
  if (count(dex.moves) < 300) problems.push(`only ${count(dex.moves)} moves`);
  if (count(dex.items) < 80) problems.push(`only ${count(dex.items)} items`);
  if (meta.totals.teams < 300) problems.push(`only ${meta.totals.teams} teams`);
  const tiered = Object.values(meta.pokemon).filter((entry) => entry.tier).length;
  if (tiered < 8) problems.push(`only ${tiered} Pokémon in the tier list`);
  if (problems.length > 0) throw new Error(`Refusing to write: ${problems.join("; ")}`);
}

const generatedAt = new Date().toISOString();
const dex = await buildDex(await readCatalog());
console.log(
  `Dex: ${Object.keys(dex.species).length} Pokémon, ${Object.keys(dex.moves).length} moves, ` +
    `${Object.keys(dex.items).length} items, ${Object.keys(dex.abilities).length} abilities`,
);

const collected = await collectTournaments({ dex: createResolver(dex), cacheDir: CACHE_DIR });
const { meta, topTeams } = aggregate({ ...collected, items: dex.items });

assertSane(dex, meta);
const files = {
  "dex.json": { schema: SCHEMA_VERSION, ...dex },
  "meta.json": { schema: SCHEMA_VERSION, regulation: collected.regulation, ...meta },
  "teams.json": { schema: SCHEMA_VERSION, ...topTeams },
};
await mkdir(flags.out, { recursive: true });
const hash = createHash("sha1");
const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;
for (const [name, data] of Object.entries(files)) {
  const json = JSON.stringify(data);
  hash.update(json);
  await writeFile(path.join(flags.out, name), json);
  console.log(`  wrote ${name} (${kb(Buffer.byteLength(json))}, ${kb(gzipSync(json).length)} gzipped)`);
}
await writeFile(
  path.join(flags.out, "version.json"),
  JSON.stringify({ schema: SCHEMA_VERSION, version: hash.digest("hex").slice(0, 12), generatedAt }),
);
await writeFile(
  path.join(flags.out, "roster.json"),
  JSON.stringify(Object.values(dex.species).map((entry) => entry.id).sort((a, b) => a - b)),
);
