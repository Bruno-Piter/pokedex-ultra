"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { detailsQuery, moveFactsQuery } from "@/features/pokemon/api/queries";
import { useLanguage } from "@/lib/i18n/use-language";

/** The long descriptions in the current language, loaded by the first one to show them. */
export function useDetails() {
  const [language] = useLanguage();
  return useQuery({ ...detailsQuery(language), placeholderData: keepPreviousData }).data;
}

/** Who each move of the main games hits and what it does. */
export function useMoveFacts() {
  return useQuery(moveFactsQuery()).data;
}
