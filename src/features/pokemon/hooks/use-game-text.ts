"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { gameTextQuery, voiceQuery } from "@/features/pokemon/api/queries";
import { useLanguage } from "@/lib/i18n/use-language";

/** Puts a move, item or ability description in the current language. */
export function useGameText(): <T extends string | null | undefined>(text: T) => T | string {
  const [language] = useLanguage();
  const { data } = useQuery({ ...gameTextQuery(), enabled: language === "pt" });
  const translations = language === "pt" ? data : undefined;
  return useCallback((text) => (text && translations?.[text]) || text, [translations]);
}

/** Every entry starts with the name and the kind: "Bulbasaur, o Pokémon semente. …" */
const KIND = /^[^,]+, o (Pokémon [^.]+)\./;

/**
 * The entry of a species in Portuguese, which only the app itself has: the
 * games were never translated. Nothing while the app is in English.
 */
export function usePortugueseEntry(species: number | undefined) {
  const [language] = useLanguage();
  const { data } = useQuery({ ...voiceQuery(), enabled: language === "pt" });
  const text = language === "pt" && species ? data?.[species]?.[0] : undefined;
  return text ? { text, kind: KIND.exec(text)?.[1] ?? null } : null;
}
