import type { Language } from "@/lib/i18n/language";

/**
 * MP3s made by scripts/voice/generate.py. They live in the `voice` branch, so
 * they don't weigh on `main` or on deploys. Phones keep what they have played:
 * another voice needs another folder.
 *
 * The service worker uses this file too, so it can't import app code (types are fine).
 */
export const RECORDINGS_URL = "https://raw.githubusercontent.com/Bruno-Piter/pokedex-ultra/voice/";

const FOLDERS: Record<Language, string> = { pt: "rotom", en: "rotom-en", ja: "rotom-ja" };

export function recordingUrl(language: Language, species: number, version: string): string {
  return `${RECORDINGS_URL}${FOLDERS[language]}/${species}.mp3?v=${version}`;
}
