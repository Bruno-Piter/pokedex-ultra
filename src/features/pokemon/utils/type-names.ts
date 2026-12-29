import { normalizeSearchText } from "@/lib/data/catalog";
import { defineText, type Language } from "@/lib/i18n/language";
import type { PokemonTypeName } from "@/features/pokemon/utils/format";

const TYPE_NAMES_BY_LANGUAGE = defineText<Record<PokemonTypeName, string>>({
  en: {
    normal: "Normal",
    fire: "Fire",
    water: "Water",
    electric: "Electric",
    grass: "Grass",
    ice: "Ice",
    fighting: "Fighting",
    poison: "Poison",
    ground: "Ground",
    flying: "Flying",
    psychic: "Psychic",
    bug: "Bug",
    rock: "Rock",
    ghost: "Ghost",
    dragon: "Dragon",
    dark: "Dark",
    steel: "Steel",
    fairy: "Fairy",
  },
  pt: {
    normal: "Normal",
    fire: "Fogo",
    water: "Água",
    electric: "Elétrico",
    grass: "Planta",
    ice: "Gelo",
    fighting: "Lutador",
    poison: "Venenoso",
    ground: "Terrestre",
    flying: "Voador",
    psychic: "Psíquico",
    bug: "Inseto",
    rock: "Pedra",
    ghost: "Fantasma",
    dragon: "Dragão",
    dark: "Sombrio",
    steel: "Aço",
    fairy: "Fada",
  },
  ja: {
    normal: "ノーマル",
    fire: "ほのお",
    water: "みず",
    electric: "でんき",
    grass: "くさ",
    ice: "こおり",
    fighting: "かくとう",
    poison: "どく",
    ground: "じめん",
    flying: "ひこう",
    psychic: "エスパー",
    bug: "むし",
    rock: "いわ",
    ghost: "ゴースト",
    dragon: "ドラゴン",
    dark: "あく",
    steel: "はがね",
    fairy: "フェアリー",
  },
});

/** Names by type slug, which reaches the app as plain text. */
export const TYPE_NAMES = defineText<Record<string, string>>(TYPE_NAMES_BY_LANGUAGE);

const AND: Record<Language, string> = { en: " and ", pt: " e ", ja: "・" };

/** "Fire and Flying". */
export function joinTypeNames(types: readonly string[], language: Language): string {
  return types.map((type) => TYPE_NAMES[language][type] ?? type).join(AND[language]);
}

const SEARCHABLE = Object.values(TYPE_NAMES).map((names) =>
  Object.fromEntries(
    Object.entries(names).map(([type, name]) => [type, normalizeSearchText(name)]),
  ),
);

/** Whether a normalized search finds a type by its name in any language ("fogo", "fire"). */
export function matchesTypeName(type: string, search: string): boolean {
  return SEARCHABLE.some((names) => names[type]?.startsWith(search));
}
