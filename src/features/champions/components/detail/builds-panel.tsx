"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Segmented } from "@/components/ui/segmented";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { BuildCard } from "@/features/champions/components/build-card";
import { getBuilds } from "@/features/champions/utils/form-builds";

type BuildSort = "count" | "winRate";

const SORT_OPTIONS: { value: BuildSort; label: string }[] = [
  { value: "count", label: "Popular" },
  { value: "winRate", label: "Best win rate" },
];

export function BuildsPanel({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const [sort, setSort] = useState<BuildSort>("count");
  const builds = useMemo(
    () =>
      getBuilds(data, pokemon).toSorted((a, b) =>
        sort === "count" ? b.count - a.count : (b.winRate ?? 0) - (a.winRate ?? 0),
      ),
    [data, pokemon, sort],
  );

  if (builds.length === 0) {
    return (
      <EmptyState
        title="No builds yet"
        description={`Too few tournament teams used ${pokemon.name} this season to tell what works.`}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="px-1 text-sm text-muted-foreground">
          <strong className="font-heading text-foreground tabular-nums">{builds.length}</strong>{" "}
          {builds.length === 1 ? "set" : "sets"}
          <span className="max-sm:hidden"> from tournaments</span>
        </p>
        {builds.length > 1 ? (
          <Segmented label="Order" size="sm" options={SORT_OPTIONS} value={sort} onChange={setSort} />
        ) : null}
      </div>
      <div className="grid gap-3 xl:grid-cols-2">
        {builds.map((build) => (
          <BuildCard key={build.key} build={build} data={data} />
        ))}
      </div>
    </div>
  );
}
