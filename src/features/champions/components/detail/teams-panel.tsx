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
import { formatShare, formatWinRate } from "@/features/champions/utils/format";
import { PanelSection } from "@/features/pokemon/components/detail/panel-section";

type PartnerSort = "share" | "winRate";

const PARTNER_SORTS: { value: PartnerSort; label: string }[] = [
  { value: "share", label: "Popular" },
  { value: "winRate", label: "Win rate" },
];

const TEAMS_STEP = 6;

function Partners({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const [sort, setSort] = useState<PartnerSort>("share");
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
      title="Best partners"
      description="Share of teams and win rate together."
      action={
        <Segmented
          label="Order"
          size="sm"
          options={PARTNER_SORTS}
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
              {formatShare(mate.share)}
            </span>
          ),
          value: formatWinRate(mate.winRate),
        }))}
      />
    </PanelSection>
  );
}

export function TeamsPanel({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const teams = useChampionsTeams();
  const [visible, setVisible] = useState(TEAMS_STEP);
  const topTeams = useMemo(
    () => (teams.data ? getTopTeams(data, teams.data, pokemon) : []),
    [data, teams.data, pokemon],
  );

  if (!data.usage.has(pokemon.species)) {
    return (
      <EmptyState
        title="No teams yet"
        description={`No tournament team has used ${pokemon.name} this season.`}
      />
    );
  }

  return (
    <div className="space-y-5">
      <Partners data={data} pokemon={pokemon} />
      <section>
        <h2 className="mb-2.5 px-1 font-heading text-base font-bold sm:text-lg">
          Top teams with {pokemon.name}
        </h2>
        {teams.isError ? (
          <ErrorState
            title="Couldn't load the teams"
            onRetry={() => void teams.refetch()}
            retrying={teams.isFetching}
          />
        ) : !teams.data ? (
          <div className="grid gap-3 xl:grid-cols-2" aria-busy aria-label="Loading teams">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-[9.5rem] rounded-3xl" />
            ))}
          </div>
        ) : topTeams.length === 0 ? (
          <p className="glass-panel rounded-3xl p-5 text-sm text-muted-foreground">
            {pokemon.name} isn&apos;t on any of the season&apos;s top {teams.data.length} teams.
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
                Show more teams
              </Button>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
