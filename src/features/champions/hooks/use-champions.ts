"use client";

import { useQuery } from "@tanstack/react-query";
import { championsQuery, championsTeamsQuery } from "@/features/champions/api/queries";
import { useLanguage } from "@/lib/i18n/use-language";

export function useChampions(enabled = true) {
  const [language] = useLanguage();
  return useQuery({ ...championsQuery(language), enabled });
}

export function useChampionsTeams() {
  return useQuery(championsTeamsQuery(useChampions().data));
}
