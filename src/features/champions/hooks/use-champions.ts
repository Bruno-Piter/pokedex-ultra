"use client";

import { useQuery } from "@tanstack/react-query";
import { championsQuery, championsTeamsQuery } from "@/features/champions/api/queries";

export function useChampions(enabled = true) {
  return useQuery({ ...championsQuery(), enabled });
}

export function useChampionsTeams() {
  return useQuery(championsTeamsQuery(useChampions().data));
}
