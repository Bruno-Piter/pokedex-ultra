"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Segmented } from "@/components/ui/segmented";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { BuildCard } from "@/features/champions/components/build-card";
import { getBuilds } from "@/features/champions/utils/form-builds";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    popular: "Popular",
    bestWinRate: "Best win rate",
    empty: "No builds yet",
    emptyHint: (name: string) =>
      `Too few tournament teams used ${name} this season to tell what works.`,
    sets: (count: number) => (count === 1 ? "set" : "sets"),
    source: "from tournaments",
    order: "Order",
  },
  pt: {
    popular: "Populares",
    bestWinRate: "Mais vitórias",
    empty: "Ainda sem builds",
    emptyHint: (name) =>
      `Poucos times de torneio usaram ${name} nesta temporada para saber o que funciona.`,
    sets: (count) => (count === 1 ? "build" : "builds"),
    source: "de torneios",
    order: "Ordem",
  },
  ja: {
    popular: "人気順",
    bestWinRate: "勝率順",
    empty: "型はまだありません",
    emptyHint: (name) =>
      `今シーズンは${name}を使った大会チームが少なく、どの型が強いかまだ分かりません。`,
    sets: () => "個の型",
    source: "大会のデータ",
    order: "並び順",
  },
});

type BuildSort = "count" | "winRate";

export function BuildsPanel({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const t = useText(TEXT);
  const [sort, setSort] = useState<BuildSort>("count");
  const sorts: { value: BuildSort; label: string }[] = [
    { value: "count", label: t.popular },
    { value: "winRate", label: t.bestWinRate },
  ];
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
        title={t.empty}
        description={t.emptyHint(pokemon.name)}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="px-1 text-sm text-muted-foreground">
          <strong className="font-heading text-foreground tabular-nums">{builds.length}</strong>{" "}
          {t.sets(builds.length)}
          <span className="max-sm:hidden"> {t.source}</span>
        </p>
        {builds.length > 1 ? (
          <Segmented label={t.order} size="sm" options={sorts} value={sort} onChange={setSort} />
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
