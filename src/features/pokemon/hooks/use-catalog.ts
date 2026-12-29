"use client";

import { useQuery } from "@tanstack/react-query";
import { catalogQuery, movesIndexQuery } from "@/features/pokemon/api/queries";
import { useLanguage } from "@/lib/i18n/use-language";

export function useCatalog() {
  const [language] = useLanguage();
  return useQuery(catalogQuery(language));
}

export function useMovesIndex(enabled = true) {
  const [language] = useLanguage();
  return useQuery({ ...movesIndexQuery(language), enabled });
}
