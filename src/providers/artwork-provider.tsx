"use client";

import { createStoredChoice } from "@/lib/stored-choice";

export type ArtworkMode = "official" | "pixel";

const useStoredMode = createStoredChoice<ArtworkMode>(
  "pokedex-artwork-mode",
  ["official", "pixel"],
  "official",
);

/** Global sprite style: official artwork or pixel art. */
export function useArtworkMode() {
  const [mode, setMode] = useStoredMode();
  return { mode, setMode };
}
