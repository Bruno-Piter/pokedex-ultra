import type { StatName } from "@/features/pokemon/types";
import { CATALOG_STAT_ORDER, normalizeSearchText } from "@/lib/data/catalog";
import type { DamageClass } from "@/lib/data/moves";
import bundledVersion from "../../../data/champions/version.json";

/**
 * Pokémon Champions data (written by scripts/champions/build.mjs).
 *
 * A copy ships with the app. A GitHub Action refreshes it twice a month on the
 * `champions-data` branch, and the app uses that newer copy when it can, so
 * new tournament results don't need a deploy.
 */
const SCHEMA_VERSION = 1;
const REMOTE_URL = "https://raw.githubusercontent.com/Bruno-Piter/pokedex-ultra/champions-data";
const REMOTE_TIMEOUT_MS = 2500;

export const TIERS = ["S", "A", "B", "C", "D"] as const;
export type Tier = (typeof TIERS)[number];

// ---------------------------------------------------------------------------
// Files
// ---------------------------------------------------------------------------

type VersionFile = { schema: number; version: string; generatedAt: string };

type CountList = [id: string, count: number][];

type RecordFields = { count: number; wins: number; matches: number };

export type DexFile = {
  schema: number;
  species: Record<
    string,
    {
      id: number;
      slug: string;
      name: string;
      num: number;
      types: string[];
      stats: number[];
      abilities: string[];
      weight: number;
      sprites: number;
      base?: string;
      mega?: boolean;
      battleOnly?: boolean;
      cosmetic?: boolean;
      stone?: string;
      /** Indexes into the keys of `moves`. */
      moves?: number[];
    }
  >;
  moves: Record<string, Omit<ChampionsMove, "id" | "search">>;
  abilities: Record<string, { name: string; description: string }>;
  items: Record<
    string,
    {
      name: string;
      description: string;
      sprite: string | null;
      megaStone?: Record<string, string>;
    }
  >;
};

export type MetaFile = {
  schema: number;
  regulation: { id: string; name: string; start: string };
  totals: { tournaments: number; teams: number; matches: number; lastEvent: string };
  pokemon: Record<
    string,
    RecordFields & {
      rank: number;
      usage: number;
      trend: number;
      tier: Tier | null;
      score: number;
      moves: CountList;
      items: CountList;
      abilities: CountList;
      natures: CountList;
      mates: [id: string, count: number, wins: number, matches: number][];
      builds: (RecordFields & {
        ability: string;
        item: string;
        moves: string[];
        natures: CountList;
        mates: string[];
      })[];
      /** Indexes into teams.json. */
      teams: number[];
    }
  >;
  megas: Record<
    string,
    RecordFields & {
      species: string;
      stone: string;
      usage: number;
      tier: Tier | null;
      score: number;
    }
  >;
  moves: Record<string, { count: number; users: CountList }>;
  items: Record<string, { count: number; users: CountList }>;
  abilities: Record<string, { count: number; users: CountList }>;
  cores: { pairs: Core[]; trios: Core[] };
};

export type TeamsFile = {
  schema: number;
  teams: {
    player: string;
    placing: number;
    record: [wins: number, losses: number, ties: number];
    tournament: number;
    sets: [
      species: string,
      item: string | null,
      ability: string | null,
      nature: string | null,
      moves: string[],
    ][];
  }[];
  tournaments: { id: string; name: string; date: string; players: number }[];
};

// ---------------------------------------------------------------------------
// What the app works with
// ---------------------------------------------------------------------------

export type ChampionsSource = { version: string; generatedAt: string; remote: boolean };

export type ChampionsMove = {
  id: string;
  name: string;
  type: string;
  category: DamageClass;
  power: number | null;
  /** null: never misses. */
  accuracy: number | null;
  pp: number;
  priority: number;
  target: string;
  flags: string[];
  description: string;
  search: string;
};

export type ChampionsAbility = { id: string; name: string; description: string; search: string };

export type ChampionsItem = {
  id: string;
  name: string;
  description: string;
  sprite: string | null;
  /** Species → Mega Evolution it unlocks. */
  megaStone: Record<string, string> | null;
  search: string;
};

export type ChampionsPokemon = {
  /** Pokémon Showdown id, e.g. "charizardmegax". */
  id: string;
  /** PokéAPI id: artwork and the link to the Pokédex. */
  pokemonId: number;
  /** PokéAPI slug, used in URLs. */
  slug: string;
  name: string;
  num: number;
  types: string[];
  stats: Record<StatName, number>;
  bst: number;
  abilities: string[];
  /** Kilograms. */
  weight: number;
  sprites: number;
  /** Battle forms (Aegislash Blade) and cosmetic ones aren't listed on their own. */
  kind: "pokemon" | "mega" | "battle" | "cosmetic";
  /** Pokémon whose usage data covers this form (itself unless it's a mega or a form). */
  species: string;
  /** Mega Stone. */
  stone: string | null;
  /** Move ids, shared with the base Pokémon when the form has none. */
  moves: string[];
  search: string;
};

export type WinRecord = {
  count: number;
  wins: number;
  matches: number;
  /** 0–1, or null without finished matches. */
  winRate: number | null;
};

/** An entry of a "most common" list; `share` is 0–1 of the teams using the Pokémon. */
export type Ranked = { id: string; count: number; share: number };

export type Mate = WinRecord & { id: string; share: number };

export type Build = WinRecord & {
  key: string;
  ability: string;
  item: string;
  moves: string[];
  share: number;
  natures: Ranked[];
  mates: string[];
};

export type PokemonUsage = WinRecord & {
  id: string;
  rank: number;
  usage: number;
  /** Usage in the recent half of the season minus the first half. */
  trend: number;
  tier: Tier | null;
  score: number;
  moves: Ranked[];
  items: Ranked[];
  abilities: Ranked[];
  natures: Ranked[];
  mates: Mate[];
  builds: Build[];
  teams: number[];
};

export type MegaUsage = WinRecord & {
  id: string;
  species: string;
  stone: string;
  usage: number;
  tier: Tier | null;
  score: number;
};

export type Core = { members: string[]; count: number; wins: number; matches: number };

/** How many teams use a move, item or ability, and which Pokémon do. */
export type EntryUsage = { count: number; users: Ranked[] };

export type ChampionsData = {
  source: ChampionsSource;
  regulation: MetaFile["regulation"];
  totals: MetaFile["totals"];
  /** Every Pokémon and Mega Evolution worth listing, in dex order. */
  list: ChampionsPokemon[];
  byId: ReadonlyMap<string, ChampionsPokemon>;
  bySlug: ReadonlyMap<string, ChampionsPokemon>;
  byPokemonId: ReadonlyMap<number, ChampionsPokemon>;
  /** Mega Evolutions of each Pokémon. */
  megasOf: ReadonlyMap<string, ChampionsPokemon[]>;
  moves: ReadonlyMap<string, ChampionsMove>;
  items: ReadonlyMap<string, ChampionsItem>;
  abilities: ReadonlyMap<string, ChampionsAbility>;
  usage: ReadonlyMap<string, PokemonUsage>;
  megaUsage: ReadonlyMap<string, MegaUsage>;
  moveUsage: ReadonlyMap<string, EntryUsage>;
  itemUsage: ReadonlyMap<string, EntryUsage>;
  abilityUsage: ReadonlyMap<string, EntryUsage>;
  cores: { pairs: (Core & WinRecord)[]; trios: (Core & WinRecord)[] };
};

export type TeamSet = {
  species: string;
  /** Mega Evolution given by the held stone. */
  mega: string | null;
  item: string | null;
  ability: string | null;
  nature: string | null;
  moves: string[];
};

export type Team = {
  index: number;
  player: string;
  placing: number;
  wins: number;
  losses: number;
  ties: number;
  tournament: { id: string; name: string; date: string; players: number };
  sets: TeamSet[];
};

// ---------------------------------------------------------------------------
// Decoding
// ---------------------------------------------------------------------------

function withRate({ count, wins, matches }: RecordFields): WinRecord {
  return { count, wins, matches, winRate: matches > 0 ? wins / matches : null };
}

function toRanked(list: CountList, total: number): Ranked[] {
  return list.map(([id, count]) => ({ id, count, share: total > 0 ? count / total : 0 }));
}

function toMap<In, Out>(
  table: Record<string, In>,
  convert: (value: In, id: string) => Out,
): Map<string, Out> {
  return new Map(Object.entries(table).map(([id, value]) => [id, convert(value, id)]));
}

export function hydrateChampions(
  dex: DexFile,
  meta: MetaFile,
  source: ChampionsSource,
): ChampionsData {
  if (dex?.schema !== SCHEMA_VERSION || meta?.schema !== SCHEMA_VERSION) {
    throw new Error("Unsupported Champions data format");
  }

  const moveIds = Object.keys(dex.moves);
  const byId = toMap(dex.species, (entry, id): ChampionsPokemon => {
    const isForm = Boolean(entry.mega || entry.battleOnly || entry.cosmetic);
    const learnset = entry.moves ?? (entry.base ? dex.species[entry.base]?.moves : undefined) ?? [];
    const stats = {} as Record<StatName, number>;
    CATALOG_STAT_ORDER.forEach((stat, index) => {
      stats[stat] = entry.stats[index] ?? 0;
    });
    return {
      id,
      pokemonId: entry.id,
      slug: entry.slug,
      name: entry.name,
      num: entry.num,
      types: entry.types,
      stats,
      bst: entry.stats.reduce((sum, value) => sum + value, 0),
      abilities: entry.abilities,
      weight: entry.weight,
      sprites: entry.sprites,
      kind: entry.mega
        ? "mega"
        : entry.battleOnly
          ? "battle"
          : entry.cosmetic
            ? "cosmetic"
            : "pokemon",
      species: isForm ? (entry.base ?? id) : id,
      stone: entry.stone ?? null,
      moves: learnset.map((index) => moveIds[index]),
      search: `${normalizeSearchText(entry.slug)} ${normalizeSearchText(entry.name)}`,
    };
  });

  const all = [...byId.values()].sort(
    (a, b) => a.num - b.num || Number(a.kind === "mega") - Number(b.kind === "mega") || a.pokemonId - b.pokemonId,
  );
  const megasOf = new Map<string, ChampionsPokemon[]>();
  for (const pokemon of all) {
    if (pokemon.kind !== "mega") continue;
    megasOf.set(pokemon.species, [...(megasOf.get(pokemon.species) ?? []), pokemon]);
  }

  const named = <T extends { name: string }>(entry: T, id: string) => ({
    ...entry,
    id,
    search: normalizeSearchText(entry.name),
  });
  const entryUsage = (entry: { count: number; users: CountList }): EntryUsage => ({
    count: entry.count,
    users: toRanked(entry.users, entry.count),
  });

  return {
    source,
    regulation: meta.regulation,
    totals: meta.totals,
    list: all.filter((pokemon) => pokemon.kind === "pokemon" || pokemon.kind === "mega"),
    byId,
    bySlug: new Map(all.map((pokemon) => [pokemon.slug, pokemon])),
    byPokemonId: new Map(all.map((pokemon) => [pokemon.pokemonId, pokemon])),
    megasOf,
    moves: toMap(dex.moves, named),
    abilities: toMap(dex.abilities, named),
    items: toMap(dex.items, (item, id) => ({
      ...named(item, id),
      megaStone: item.megaStone ?? null,
    })),
    usage: toMap(meta.pokemon, (entry, id): PokemonUsage => ({
      id,
      ...withRate(entry),
      rank: entry.rank,
      usage: entry.usage,
      trend: entry.trend,
      tier: entry.tier,
      score: entry.score,
      moves: toRanked(entry.moves, entry.count),
      items: toRanked(entry.items, entry.count),
      abilities: toRanked(entry.abilities, entry.count),
      natures: toRanked(entry.natures, entry.count),
      mates: entry.mates.map(([mate, count, wins, matches]) => ({
        id: mate,
        share: entry.count > 0 ? count / entry.count : 0,
        ...withRate({ count, wins, matches }),
      })),
      builds: entry.builds.map((build) => ({
        key: [build.ability, build.item, ...build.moves].join("|"),
        ability: build.ability,
        item: build.item,
        moves: build.moves,
        ...withRate(build),
        share: entry.count > 0 ? build.count / entry.count : 0,
        natures: toRanked(build.natures, build.count),
        mates: build.mates,
      })),
      teams: entry.teams,
    })),
    megaUsage: toMap(meta.megas, (entry, id): MegaUsage => ({
      id,
      ...withRate(entry),
      species: entry.species,
      stone: entry.stone,
      usage: entry.usage,
      tier: entry.tier,
      score: entry.score,
    })),
    moveUsage: toMap(meta.moves, entryUsage),
    itemUsage: toMap(meta.items, entryUsage),
    abilityUsage: toMap(meta.abilities, entryUsage),
    cores: {
      pairs: meta.cores.pairs.map((core) => ({ ...core, ...withRate(core) })),
      trios: meta.cores.trios.map((core) => ({ ...core, ...withRate(core) })),
    },
  };
}

export function hydrateTeams(file: TeamsFile, items: ChampionsData["items"]): Team[] {
  if (file?.schema !== SCHEMA_VERSION) throw new Error("Unsupported Champions teams format");
  return file.teams.map((team, index) => ({
    index,
    player: team.player,
    placing: team.placing,
    wins: team.record[0],
    losses: team.record[1],
    ties: team.record[2],
    tournament: file.tournaments[team.tournament],
    sets: team.sets.map(([species, item, ability, nature, moves]) => ({
      species,
      mega: (item && items.get(item)?.megaStone?.[species]) || null,
      item,
      ability,
      nature,
      moves,
    })),
  }));
}

/** Finds a Pokémon by PokéAPI slug, PokéAPI id or Showdown id. */
export function findChampionsPokemon(
  data: ChampionsData,
  key: string,
): ChampionsPokemon | undefined {
  const raw = key.trim().toLowerCase();
  return data.bySlug.get(raw) ?? data.byPokemonId.get(Number(raw)) ?? data.byId.get(raw);
}

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------

export const BUNDLED_SOURCE: ChampionsSource = { ...bundledVersion, remote: false };

/** The refreshed copy wins only when the app can read it and it is newer. */
export function pickSource(remote: VersionFile | null): ChampionsSource {
  const usable =
    remote?.schema === SCHEMA_VERSION &&
    /^[\w-]+$/.test(remote.version) &&
    Date.parse(remote.generatedAt) > Date.parse(BUNDLED_SOURCE.generatedAt);
  return usable
    ? { version: remote.version, generatedAt: remote.generatedAt, remote: true }
    : BUNDLED_SOURCE;
}

async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`Could not load ${url} (${response.status})`);
  return (await response.json()) as T;
}

async function resolveSource(): Promise<ChampionsSource> {
  // While developing, the files in data/champions are the ones being worked on.
  if (process.env.NODE_ENV === "development") return BUNDLED_SOURCE;
  const remote = await Promise.race([
    getJson<VersionFile>(`${REMOTE_URL}/version.json`).catch(() => null),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), REMOTE_TIMEOUT_MS)),
  ]);
  return pickSource(remote);
}

/** Both URLs change with the content, so they can be cached forever. */
function loadFile<T>(source: ChampionsSource, file: string, signal?: AbortSignal): Promise<T> {
  return getJson<T>(
    source.remote
      ? `${REMOTE_URL}/${source.version}/${file}`
      : `/data/champions/${file}?v=${source.version}`,
    { signal, cache: "force-cache" },
  );
}

export async function fetchChampions(signal?: AbortSignal): Promise<ChampionsData> {
  const load = async (source: ChampionsSource) => {
    const [dex, meta] = await Promise.all([
      loadFile<DexFile>(source, "dex.json", signal),
      loadFile<MetaFile>(source, "meta.json", signal),
    ]);
    return hydrateChampions(dex, meta, source);
  };

  const source = await resolveSource();
  try {
    return await load(source);
  } catch (error) {
    if (!source.remote || signal?.aborted) throw error;
    return load(BUNDLED_SOURCE);
  }
}

/** Always from the same copy as `data`, whose team indexes point into this file. */
export async function fetchChampionsTeams(
  data: ChampionsData,
  signal?: AbortSignal,
): Promise<Team[]> {
  return hydrateTeams(await loadFile<TeamsFile>(data.source, "teams.json", signal), data.items);
}
