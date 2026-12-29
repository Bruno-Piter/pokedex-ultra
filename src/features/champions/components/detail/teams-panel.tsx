"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { RankingList } from "@/features/champions/components/ranking-list";
import { TeamCard } from "@/features/champions/components/team-card";
import { useChampionsTeams } from "@/features/champions/hooks/use-champions";
import { getTopTeams } from "@/features/champions/utils/form-builds";
import { PanelSection } from "@/features/pokemon/components/detail/panel-section";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    popular: "Popular",
    winRate: "Win rate",
    partners: "Best partners",
    partnersNote: "Share of teams and win rate together.",
    order: "Order",
    empty: "No teams yet",
    emptyHint: (name: string) => `No tournament team has used ${name} this season.`,
    topTeams: (name: string) => `Top teams with ${name}`,
    error: "Couldn't load the teams",
    loading: "Loading teams",
    notInTop: (name: string, count: number) =>
      `${name} isn't on any of the season's top ${count} teams.`,
    more: "Show more teams",
  },
  pt: {
    popular: "Populares",
    winRate: "Vitórias",
    partners: "Melhores parceiros",
    partnersNote: "Parte dos times e taxa de vitórias juntos.",
    order: "Ordem",
    empty: "Ainda sem times",
    emptyHint: (name) => `Nenhum time de torneio usou ${name} nesta temporada.`,
    topTeams: (name) => `Melhores times com ${name}`,
    error: "Não foi possível carregar os times",
    loading: "Carregando times",
    notInTop: (name, count) => `${name} não está em nenhum dos ${count} melhores times da temporada.`,
    more: "Mostrar mais times",
  },
  ja: {
    popular: "人気順",
    winRate: "勝率順",
    partners: "相性のいい仲間",
    partnersNote: "一緒に使われる割合と、そのときの勝率。",
    order: "並び順",
    empty: "チームはまだありません",
    emptyHint: (name) => `今シーズン、${name}を使った大会チームはありません。`,
    topTeams: (name) => `${name}の上位チーム`,
    error: "チームを読み込めませんでした",
    loading: "チームを読み込み中",
    notInTop: (name, count) => `今シーズンの上位${count}チームに${name}はいません。`,
    more: "もっと見る",
  },
});

type PartnerSort = "share" | "winRate";

const TEAMS_STEP = 6;

function Partners({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const t = useText(TEXT);
  const format = useFormat();
  const [sort, setSort] = useState<PartnerSort>("share");
  const sorts: { value: PartnerSort; label: string }[] = [
    { value: "share", label: t.popular },
    { value: "winRate", label: t.winRate },
  ];
  const partners = (data.usage.get(pokemon.species)?.mates ?? [])
    .flatMap((mate) => {
      const partner = data.byId.get(mate.id);
      return partner ? [{ mate, partner }] : [];
    })
    .sort((a, b) =>
      sort === "share"
        ? b.mate.share - a.mate.share
        : (b.mate.winRate ?? 0) - (a.mate.winRate ?? 0),
    );
  if (partners.length === 0) return null;

  return (
    <PanelSection
      title={t.partners}
      description={t.partnersNote}
      action={
        <Segmented
          label={t.order}
          size="sm"
          options={sorts}
          value={sort}
          onChange={setSort}
          className="shrink-0"
        />
      }
    >
      <RankingList
        tab="teams"
        className="xl:columns-2 xl:gap-6"
        entries={partners.map(({ mate, partner }) => ({
          pokemon: partner,
          bar: mate.share,
          detail: (
            <span className="text-xs font-semibold text-muted-foreground">
              {format.share(mate.share)}
            </span>
          ),
          value: format.winRate(mate.winRate),
        }))}
      />
    </PanelSection>
  );
}

export function TeamsPanel({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const t = useText(TEXT);
  const teams = useChampionsTeams();
  const [visible, setVisible] = useState(TEAMS_STEP);
  const topTeams = useMemo(
    () => (teams.data ? getTopTeams(data, teams.data, pokemon) : []),
    [data, teams.data, pokemon],
  );

  if (!data.usage.has(pokemon.species)) {
    return (
      <EmptyState
        title={t.empty}
        description={t.emptyHint(pokemon.name)}
      />
    );
  }

  return (
    <div className="space-y-5">
      <Partners data={data} pokemon={pokemon} />
      <section>
        <h2 className="mb-2.5 px-1 font-heading text-base font-bold sm:text-lg">
          {t.topTeams(pokemon.name)}
        </h2>
        {teams.isError ? (
          <ErrorState
            title={t.error}
            onRetry={() => void teams.refetch()}
            retrying={teams.isFetching}
          />
        ) : !teams.data ? (
          <div className="grid gap-3 xl:grid-cols-2" aria-busy aria-label={t.loading}>
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-[9.5rem] rounded-3xl" />
            ))}
          </div>
        ) : topTeams.length === 0 ? (
          <p className="glass-panel rounded-3xl p-5 text-sm text-muted-foreground">
            {t.notInTop(pokemon.name, teams.data.length)}
          </p>
        ) : (
          <>
            <div className="grid items-start gap-3 xl:grid-cols-2">
              {topTeams.slice(0, visible).map((team) => (
                <TeamCard key={team.index} team={team} data={data} highlight={pokemon.species} />
              ))}
            </div>
            {topTeams.length > visible ? (
              <Button
                variant="secondary"
                onClick={() => setVisible((count) => count + TEAMS_STEP)}
                className="mt-3 h-11 w-full rounded-2xl font-semibold"
              >
                {t.more}
              </Button>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
