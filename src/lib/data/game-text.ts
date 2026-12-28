import { fetchDataFile } from "@/lib/data/version";

/**
 * Descriptions of moves, items and abilities in Portuguese, by their English
 * text (data/i18n/pt.json). New English text from a data refresh simply isn't
 * here yet, and shows in English.
 */
export type GameText = Record<string, string | undefined>;

export function fetchGameText(signal?: AbortSignal): Promise<GameText> {
  return fetchDataFile<GameText>("pt.json", signal);
}
