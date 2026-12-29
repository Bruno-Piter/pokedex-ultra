import { getFormat } from "@/lib/i18n/format";
import type { Language } from "@/lib/i18n/language";

export const POKEMON_TYPES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;

export type PokemonTypeName = (typeof POKEMON_TYPES)[number];

/** Vivid type colors: card fills, glows and icons. */
export const TYPE_COLORS: Record<PokemonTypeName, string> = {
  normal: "#8d97a8",
  fire: "#f4511e",
  water: "#2f7ff5",
  electric: "#f7b500",
  grass: "#2fa84a",
  ice: "#35c4e0",
  fighting: "#d0384a",
  poison: "#a044d6",
  ground: "#b9722d",
  flying: "#7296f5",
  psychic: "#f43f7d",
  bug: "#8aa80f",
  rock: "#a58b50",
  ghost: "#6d4fb3",
  dragon: "#5457e8",
  dark: "#5a4b63",
  steel: "#5693ad",
  fairy: "#e85ccb",
};

/** Brighter partner of each type color, so single-type gradients aren't flat. */
const TYPE_HIGHLIGHTS: Record<PokemonTypeName, string> = {
  normal: "#b9c1cd",
  fire: "#ff9a2e",
  water: "#4cc3ff",
  electric: "#ffdf4d",
  grass: "#86d957",
  ice: "#9deaf7",
  fighting: "#ff7a59",
  poison: "#d57bff",
  ground: "#e6b061",
  flying: "#a9c8ff",
  psychic: "#ff8fa3",
  bug: "#c4dc46",
  rock: "#d6c286",
  ghost: "#a08ae8",
  dragon: "#8f7dff",
  dark: "#8a7796",
  steel: "#a3cbd9",
  fairy: "#ffa9e6",
};

/** Deeper shades for labels: white text on them has at least 4.5:1 contrast. */
const TYPE_LABEL_COLORS: Record<PokemonTypeName, string> = {
  normal: "#6b7485",
  fire: "#da3600",
  water: "#1f71e6",
  electric: "#f7b500",
  grass: "#008729",
  ice: "#00809b",
  fighting: "#d0384a",
  poison: "#a044d6",
  ground: "#a9641a",
  flying: "#4f70cb",
  psychic: "#dd236a",
  bug: "#637e00",
  rock: "#8b7237",
  ghost: "#6d4fb3",
  dragon: "#5457e8",
  dark: "#5a4b63",
  steel: "#3f7c95",
  fairy: "#c539ab",
};

export function isPokemonType(value: string): value is PokemonTypeName {
  return (POKEMON_TYPES as readonly string[]).includes(value);
}

export function getTypeColor(type: string): string {
  return TYPE_COLORS[type as PokemonTypeName] ?? "#888888";
}

/** Background and text of a type label (badge). */
export function getTypeLabelColors(type: string): { background: string; color: string } {
  return {
    background: TYPE_LABEL_COLORS[type as PokemonTypeName] ?? "#6b7280",
    color: type === "electric" ? "#1a1a1a" : "#ffffff",
  };
}

/** Gradient pair for a Pokémon: its two types, or a type and its highlight. */
export function getPokemonTypeColors(types: readonly string[]): [string, string] {
  const first = types[0] ?? "normal";
  const primary = getTypeColor(first);
  const secondary = types[1]
    ? getTypeColor(types[1])
    : (TYPE_HIGHLIGHTS[first as PokemonTypeName] ?? primary);
  return [primary, secondary];
}

/** "#006" style national dex number. */
export function formatDexNumber(speciesId: number): string {
  return `#${String(speciesId).padStart(3, "0")}`;
}

export function titleCase(slug: string): string {
  return slug
    .split(/[-\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function formatWeight(weight: number, language: Language): string {
  return `${getFormat(language).decimal(weight / 10)} kg`;
}

export function formatHeight(height: number, language: Language): string {
  return `${getFormat(language).decimal(height / 10)} m`;
}

const GENDERLESS = { en: "Genderless", pt: "Sem gênero", ja: "性別不明" };

/** Female share in % (gender_rate is in eighths), or null when genderless. */
export function getFemaleRatio(genderRate: number): number | null {
  if (genderRate < 0) return null;
  return (genderRate / 8) * 100;
}

export function formatGenderRate(genderRate: number, language: Language): string {
  const female = getFemaleRatio(genderRate);
  if (female === null) return GENDERLESS[language];
  const { compact } = getFormat(language);
  return `${compact(100 - female)}% ♂ · ${compact(female)}% ♀`;
}

/** Chance of catching with a Poké Ball at full HP (Gen 5+ approximation). */
export function getCatchChance(captureRate: number): number {
  return Math.min(100, (captureRate / 3 / 255) * 100);
}

export const GENERATION_RANGES = [
  { gen: 1, short: "I", region: "Kanto" },
  { gen: 2, short: "II", region: "Johto" },
  { gen: 3, short: "III", region: "Hoenn" },
  { gen: 4, short: "IV", region: "Sinnoh" },
  { gen: 5, short: "V", region: "Unova" },
  { gen: 6, short: "VI", region: "Kalos" },
  { gen: 7, short: "VII", region: "Alola" },
  { gen: 8, short: "VIII", region: "Galar" },
  { gen: 9, short: "IX", region: "Paldea" },
] as const;

const JAPANESE_REGIONS: Record<string, string> = {
  Kanto: "カントー",
  Johto: "ジョウト",
  Hoenn: "ホウエン",
  Sinnoh: "シンオウ",
  Unova: "イッシュ",
  Kalos: "カロス",
  Alola: "アローラ",
  Galar: "ガラル",
  Hisui: "ヒスイ",
  Paldea: "パルデア",
};

export function getRegionName(region: string, language: Language): string {
  return (language === "ja" && JAPANESE_REGIONS[region]) || region;
}

const GENERATION = { en: "Generation", pt: "Geração" };
const SHORT_GENERATION = { en: "Gen", pt: "Ger." };

/** "Generation IV", "Gen IV" when short, or "第4世代" in Japanese. */
export function getGenerationLabel(generation: number, language: Language, short = false): string {
  if (language === "ja") return `第${generation}世代`;
  const range = GENERATION_RANGES.find(({ gen }) => gen === generation);
  const word = (short ? SHORT_GENERATION : GENERATION)[language];
  return `${word} ${range?.short ?? generation}`;
}
