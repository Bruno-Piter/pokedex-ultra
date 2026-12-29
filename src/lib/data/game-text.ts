import type { Language } from "@/lib/i18n/language";
import { fetchDataFile } from "@/lib/data/version";

/** The data comes in English; the other languages have a file of their own. */
export type TranslatedLanguage = Exclude<Language, "en">;

/** Official names by the English one. What isn't here shows in English. */
type Names = Record<string, string | undefined>;

export type GameNames = {
  pokemon: Names;
  moves: Names;
  abilities: Names;
  items: Names;
  /** Items and places that make a Pokémon evolve, by their PokéAPI slug. */
  evolution: Names;
};

export type GameText = {
  /**
   * Descriptions of moves, items and abilities by their English text
   * (data/i18n). New English text from a data refresh simply isn't here yet,
   * and shows in English.
   */
  texts: Record<string, string | undefined>;
  /** Missing in Portuguese: Brazil uses the English names. */
  names?: GameNames;
};

export function fetchGameText(
  language: TranslatedLanguage,
  signal?: AbortSignal,
): Promise<GameText> {
  return fetchDataFile<GameText>(`${language}.json`, signal);
}
