import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { loadNames, namesLanguage } from "@/features/pokemon/api/queries";
import { fetchLadder, fetchRankedUsage, type BattleFormat } from "@/lib/data/battle-data";
import { fetchChampions, fetchChampionsTeams, type ChampionsData } from "@/lib/data/champions";
import type { Language } from "@/lib/i18n/language";

export function championsQuery(language: Language) {
  const names = namesLanguage(language);
  return queryOptions({
    queryKey: ["champions", "data", names],
    queryFn: ({ client, signal }) => fetchChampions(loadNames(client, names), signal),
    // Changing the language keeps the page as it is until the new names arrive.
    placeholderData: keepPreviousData,
    gcTime: Infinity,
    // Maps inside: skip deep structural comparison.
    structuralSharing: false,
  });
}

export function championsTeamsQuery(data: ChampionsData | undefined) {
  return queryOptions({
    queryKey: ["champions", "teams", data?.source.version],
    queryFn: ({ signal }) => fetchChampionsTeams(data!, signal),
    enabled: data !== undefined,
    structuralSharing: false,
  });
}

/** The ladder moves every day, unlike the rest of the data. */
const LADDER_STALE_TIME = 60 * 60 * 1000;

export function ladderQuery(format: BattleFormat) {
  return queryOptions({
    queryKey: ["champions", "ladder", format],
    queryFn: ({ signal }) => fetchLadder(format, signal),
    staleTime: LADDER_STALE_TIME,
  });
}

export function rankedUsageQuery(species: string, format: BattleFormat) {
  return queryOptions({
    queryKey: ["champions", "ranked", format, species],
    queryFn: ({ signal }) => fetchRankedUsage(species, format, signal),
    staleTime: LADDER_STALE_TIME,
  });
}
