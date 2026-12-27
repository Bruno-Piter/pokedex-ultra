import { queryOptions } from "@tanstack/react-query";
import { fetchLadder, fetchRankedUsage, type BattleFormat } from "@/lib/data/battle-data";
import { fetchChampions, fetchChampionsTeams, type ChampionsData } from "@/lib/data/champions";

export function championsQuery() {
  return queryOptions({
    queryKey: ["champions", "data"],
    queryFn: ({ signal }) => fetchChampions(signal),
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
