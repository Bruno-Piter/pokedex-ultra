import { fetchDataFile } from "@/lib/data/version";

/**
 * What the Pokédex says about each species (national dex number), in
 * Portuguese, with the version of its recording (lib/voice/recordings.ts).
 */
export type VoiceEntries = Record<number, [text: string, version: string] | undefined>;

export function fetchVoiceEntries(signal?: AbortSignal): Promise<VoiceEntries> {
  return fetchDataFile<VoiceEntries>("voice.json", signal);
}
