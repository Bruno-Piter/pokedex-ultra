import type { Language } from "@/lib/i18n/language";
import { fetchDataFile } from "@/lib/data/version";

/**
 * What the Pokédex says about each species (national dex number) in one
 * language, with the version of its recording (lib/voice/recordings.ts).
 */
export type VoiceEntries = Record<number, [text: string, version: string] | undefined>;

export function fetchVoiceEntries(
  language: Language,
  signal?: AbortSignal,
): Promise<VoiceEntries> {
  return fetchDataFile<VoiceEntries>(`voice-${language}.json`, signal);
}
