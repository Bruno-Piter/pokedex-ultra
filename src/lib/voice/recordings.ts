/**
 * MP3s made by scripts/voice/generate.py. They live in the `voice` branch, so
 * they don't weigh on `main` or on deploys. Phones keep what they have played:
 * another voice needs another folder.
 *
 * The service worker uses this file too, so it can't import app code.
 */
export const RECORDINGS_URL =
  "https://raw.githubusercontent.com/Bruno-Piter/pokedex-ultra/voice/rotom";

export function recordingUrl(species: number, version: string): string {
  return `${RECORDINGS_URL}/${species}.mp3?v=${version}`;
}
