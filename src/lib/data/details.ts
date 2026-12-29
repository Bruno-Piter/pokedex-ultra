import type { Language } from "@/lib/i18n/language";
import { fetchDataFile } from "@/lib/data/version";

/**
 * How moves, abilities and items work in detail (scripts/details). The files
 * are only loaded when someone opens a description. Everything goes by its
 * Pokémon Showdown id.
 */

/** One fact in each line. */
type Texts = Record<string, string | undefined>;

export type Details = {
  moves: Texts;
  abilities: Texts;
  /** What the weather or the terrain some abilities summon does. */
  fields: Texts;
  /** Only the items of Pokémon Champions. */
  items: Texts;
  /** What works differently in Pokémon Champions. */
  champions: { moves: Texts; abilities: Texts };
};

export type BoostId = "atk" | "def" | "spa" | "spd" | "spe" | "accuracy" | "evasion";
export type ConditionId = "brn" | "par" | "slp" | "frz" | "psn" | "tox" | "confusion" | "flinch";

/** What a move does besides damage. Chances are in percent; without one, it always happens. */
export type MoveEffects = {
  boosts?: {
    who: "user" | "target" | "ally";
    chance?: number;
    stats: Partial<Record<BoostId, number>>;
  }[];
  status?: { id: ConditionId; chance?: number }[];
  hits?: number | [min: number, max: number];
  crit?: "high" | "always";
  /** HP restored and lost, in percent of the damage dealt. */
  drain?: number;
  recoil?: number;
  /** Percent of the maximum HP. */
  heal?: number;
  /** Who leaves the field. */
  switch?: "user" | "target";
  ohko?: boolean;
  /** The user faints. */
  faints?: boolean;
};

export type MoveFacts = Record<string, { target: string; effects?: MoveEffects } | undefined>;

export function fetchDetails(language: Language, signal?: AbortSignal): Promise<Details> {
  return fetchDataFile<Details>(`details-${language}.json`, signal);
}

export function fetchMoveFacts(signal?: AbortSignal): Promise<MoveFacts> {
  return fetchDataFile<MoveFacts>("details-moves.json", signal);
}
