/**
 * Official Japanese names of Pokémon, moves, abilities and items, by their
 * English name, and of what makes a Pokémon evolve, by its PokéAPI slug
 * → data/i18n/ja-names.json
 *
 *   node scripts/i18n/ja-names.mjs
 *
 * Run it after new Pokémon or moves arrive (it reads public/data and
 * data/champions). Names come from PokéAPI's own tables; what they don't have
 * yet shows in English. Fix or add one by hand in OVERRIDES.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const CSV_URL = "https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv";
/** Ids in PokéAPI's languages table: Japanese with kanji, then in kana. */
const JAPANESE = ["11", "1"];
const ENGLISH = "9";

const REGIONS = { Alolan: "アローラ", Galarian: "ガラル", Hisuian: "ヒスイ", Paldean: "パルデア" };

const OVERRIDES = {
  pokemon: {
    "Battle Bond Greninja": "ゲッコウガ（きずなへんげ）",
    "Own Tempo Rockruff": "イワンコ（マイペース）",
    "Partner Pikachu": "相棒ピカチュウ",
    "Partner Eevee": "相棒イーブイ",
    "Zen Galarian Darmanitan": "ガラルヒヒダルマ（ダルマモード）",
    "Paldean Tauros (Combat Breed)": "パルデアケンタロス（コンバット）",
    "Paldean Tauros (Blaze Breed)": "パルデアケンタロス（ブレイズ）",
    "Paldean Tauros (Aqua Breed)": "パルデアケンタロス（ウォーター）",
    "Koraidon (Limited Build)": "コライドン（制限形態）",
    "Koraidon (Sprinting Build)": "コライドン（疾走形態）",
    "Koraidon (Swimming Build)": "コライドン（遊泳形態）",
    "Koraidon (Gliding Build)": "コライドン（滑空形態）",
    "Miraidon (Low Power Mode)": "ミライドン（リミテッドモード）",
    "Miraidon (Drive Mode)": "ミライドン（ドライブモード）",
    "Miraidon (Aquatic Mode)": "ミライドン（フロートモード）",
    "Miraidon (Glide Mode)": "ミライドン（グライドモード）",
    "Orange Meteor Minior": "メテノ（りゅうせい・だいだいいろ）",
    "Yellow Meteor Minior": "メテノ（りゅうせい・きいろ）",
    "Green Meteor Minior": "メテノ（りゅうせい・みどりいろ）",
    "Blue Meteor Minior": "メテノ（りゅうせい・みずいろ）",
    "Indigo Meteor Minior": "メテノ（りゅうせい・あおいろ）",
    "Violet Meteor Minior": "メテノ（りゅうせい・むらさきいろ）",
    "Gigantamax Amped Toxtricity": "ストリンダー（ハイ・キョダイマックス）",
    "Gigantamax Low Key Toxtricity": "ストリンダー（ロー・キョダイマックス）",
    "Gigantamax Single Strike Urshifu": "ウーラオス（いちげき・キョダイマックス）",
    "Gigantamax Rapid Strike Urshifu": "ウーラオス（れんげき・キョダイマックス）",
    "Mega Original Magearna": "メガマギアナ（500ねんまえのいろ）",
    "Mega Curly Tatsugiri": "メガシャリタツ（そった）",
    "Mega Droopy Tatsugiri": "メガシャリタツ（たれた）",
    "Mega Stretchy Tatsugiri": "メガシャリタツ（のびた）",
  },
  moves: {},
  abilities: {},
  items: {},
  evolution: {
    "masterpiece-teacup": "ケッサクのちゃわん",
    "mt-coronet": "テンガン山",
    "eterna-forest": "ハクタイの森",
    "sinnoh-route-217": "217番道路",
    "dusty-bowl": "砂塵の窪地",
  },
};

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  const [header, ...lines] = rows;
  return lines.map((line) => Object.fromEntries(header.map((key, index) => [key, line[index]])));
}

async function table(name) {
  const response = await fetch(`${CSV_URL}/${name}.csv`, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return parseCsv(await response.text());
}

const readJson = async (file) => JSON.parse(await readFile(path.join(ROOT, file), "utf8"));

/** Full-width letters and digits take twice the space on a card. */
const narrow = (text) =>
  text
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0))
    .replace(/％/g, "%")
    .replace(/\u3000/g, " ")
    .trim();

/** PokéAPI isn't consistent about the apostrophe. */
const plain = (text) => text.replace(/’/g, "'");

/** id → name in each language, from a "…_names" table. */
function namesById(rows, idKey, nameKey = "name") {
  const names = new Map();
  for (const row of rows) {
    if (!row[nameKey]) continue;
    const entry = names.get(row[idKey]) ?? {};
    entry[row.local_language_id] = row[nameKey];
    names.set(row[idKey], entry);
  }
  return names;
}

const japanese = (entry) => {
  const name = JAPANESE.map((id) => entry?.[id]).find(Boolean);
  return name ? narrow(name) : undefined;
};

/** English name → Japanese name, for names that need no more than a lookup. */
function byEnglishName(names) {
  const result = new Map();
  for (const entry of names.values()) {
    const name = japanese(entry);
    if (entry[ENGLISH] && name) result.set(plain(entry[ENGLISH]), name);
  }
  return result;
}

const [
  species,
  formNames,
  forms,
  moves,
  abilities,
  items,
  itemList,
  places,
  placeList,
  evolutions,
] = await Promise.all(
  [
    "pokemon_species_names",
    "pokemon_form_names",
    "pokemon_forms",
    "move_names",
    "ability_names",
    "item_names",
    "items",
    "location_names",
    "locations",
    "pokemon_evolution",
  ].map(table),
);
const catalog = await readJson("public/data/catalog.json");
const movesFile = await readJson("public/data/moves.json");
const dex = await readJson("data/champions/dex.json");

const speciesNames = namesById(species, "pokemon_species_id");
const formNameById = namesById(formNames, "pokemon_form_id", "form_name");
const formOfPokemon = new Map(
  forms.filter((form) => form.is_default === "1").map((form) => [form.pokemon_id, form]),
);
const formById = new Map(forms.map((form) => [form.identifier, form]));

/** Mega, regional and other forms are written after the way the games do. */
function pokemonName({ english, num, form, kind }) {
  const base = japanese(speciesNames.get(String(num)));
  if (!base) return undefined;
  if (kind === "default") return base;
  if (english.startsWith("Totem ")) {
    const regional = english.includes("Alolan") ? REGIONS.Alolan : "";
    return `ぬし${regional}${base}${english.includes("Busted") ? "（ばれた）" : ""}`;
  }
  const mega = /^Mega .*?(?: ([XYZ]))?$/.exec(english);
  if (mega) {
    const own = japanese(formNameById.get(form?.id));
    const variant = own && !own.startsWith("メガ") && !/のすがた$/.test(own) ? `（${own}）` : "";
    return `メガ${base}${mega[1] ?? ""}${variant}`;
  }
  if (english.startsWith("Gigantamax ")) return `${base}（キョダイマックス）`;
  if (english.startsWith("Primal ")) return `ゲンシ${base}`;
  const region = Object.keys(REGIONS).find((word) => english.includes(word));
  if (region) {
    return `${REGIONS[region]}${base}`;
  }
  const formName = japanese(formNameById.get(form?.id));
  // "ヒートロトム" already says which Pokémon it is.
  if (formName?.includes(base)) return formName === base ? undefined : formName;
  return formName ? `${base}（${formName.replace(/のすがた$/, "")}）` : undefined;
}

const missing = { pokemon: [], moves: [], abilities: [], items: [], evolution: [] };
const names = { pokemon: {}, moves: {}, abilities: {}, items: {}, evolution: {} };

function add(kind, english, name) {
  const value = OVERRIDES[kind]?.[english] ?? name;
  if (value) names[kind][english] = value;
  else if (!missing[kind].includes(english)) missing[kind].push(english);
}

for (const pokemon of catalog.pokemon) {
  const form = formOfPokemon.get(String(pokemon.id));
  add(
    "pokemon",
    pokemon.displayName,
    pokemonName({
      english: pokemon.displayName,
      num: pokemon.speciesId,
      form,
      kind: pokemon.isDefault ? "default" : "form",
    }),
  );
}
for (const pokemon of Object.values(dex.species)) {
  if (names.pokemon[pokemon.name]) continue;
  add(
    "pokemon",
    pokemon.name,
    pokemonName({
      english: pokemon.name,
      num: pokemon.num,
      form: formOfPokemon.get(String(pokemon.id)) ?? formById.get(pokemon.slug),
      kind: pokemon.base ? "form" : "default",
    }),
  );
}

const moveNames = byEnglishName(namesById(moves, "move_id"));
for (const { label } of Object.values(movesFile.moves)) add("moves", label, moveNames.get(plain(label)));
for (const { name } of Object.values(dex.moves)) add("moves", name, moveNames.get(plain(name)));

const abilityNames = byEnglishName(namesById(abilities, "ability_id"));
for (const { name } of Object.values(catalog.abilities)) add("abilities", name, abilityNames.get(plain(name)));
for (const { name } of Object.values(dex.abilities)) add("abilities", name, abilityNames.get(plain(name)));

const itemById = namesById(items, "item_id");
const itemNames = byEnglishName(itemById);
for (const { name } of Object.values(dex.items)) add("items", name, itemNames.get(plain(name)));

const placeById = namesById(places, "location_id");
const itemSlugs = new Map(itemList.map((item) => [item.id, item.identifier]));
const placeSlugs = new Map(placeList.map((place) => [place.id, place.identifier]));
for (const row of evolutions) {
  for (const id of [row.trigger_item_id, row.held_item_id].filter(Boolean)) {
    add("evolution", itemSlugs.get(id), japanese(itemById.get(id)));
  }
  if (row.location_id) {
    add("evolution", placeSlugs.get(row.location_id), japanese(placeById.get(row.location_id)));
  }
}

await writeFile(
  path.join(ROOT, "data", "i18n", "ja-names.json"),
  `${JSON.stringify(names, null, 1)}\n`,
);
for (const kind of Object.keys(names)) {
  console.log(`${kind}: ${Object.keys(names[kind]).length} names`);
  if (missing[kind].length > 0) console.log(`  in English: ${missing[kind].join(", ")}`);
}
