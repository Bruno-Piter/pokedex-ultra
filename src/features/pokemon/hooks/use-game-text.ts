"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { gameTextQuery, voiceQuery } from "@/features/pokemon/api/queries";
import type { TranslatedLanguage } from "@/lib/data/game-text";
import { useLanguage } from "@/lib/i18n/use-language";

/** The file in the current language. English needs none: the data comes in it. */
function useGameTextFile() {
  const [language] = useLanguage();
  const translated = language === "en" ? null : language;
  // English has no file, so its query never runs.
  const { data } = useQuery({
    ...gameTextQuery(translated ?? "pt"),
    enabled: translated !== null,
  });
  return translated ? data : undefined;
}

/** Puts a move, item or ability description in the current language. */
export function useGameText(): <T extends string | null | undefined>(text: T) => T | string {
  const texts = useGameTextFile()?.texts;
  return useCallback((text) => (text && texts?.[text]) || text, [texts]);
}

/** Items and places of an evolution by their PokéAPI slug, when they have another name. */
export function useEvolutionNames() {
  return useGameTextFile()?.names?.evolution;
}

/** Every entry starts with the name and the kind: "Bulbasaur, o Pokémon semente. …" */
const KIND: Record<TranslatedLanguage, RegExp> = {
  pt: /^[^,]+, o (Pokémon [^.]+)\./,
  ja: /^[^、]+、([^。]+)。/,
};

/**
 * The entry of a species as the app itself tells it, because the games were
 * never translated into Portuguese and PokéAPI is only read in English.
 * Nothing while the app is in English.
 */
export function useOwnEntry(species: number | undefined) {
  const [language] = useLanguage();
  const { data } = useQuery({ ...voiceQuery(language), enabled: language !== "en" });
  if (language === "en" || !species) return null;
  const text = data?.[species]?.[0];
  return text ? { text, kind: KIND[language].exec(text)?.[1] ?? null } : null;
}
