"use client";

import { useMemo, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChampionsData } from "@/lib/data/champions";
import { ChampionsCard } from "@/features/champions/components/champions-card";
import {
  ChampionsPage,
  SectionTitle,
  SeeAllLink,
} from "@/features/champions/components/champions-page";
import { CoreCard } from "@/features/champions/components/core-card";
import { ArenaBanner } from "@/features/champions/components/hub/arena-banner";
import { SectionLinks } from "@/features/champions/components/hub/section-links";
import { ItemSprite } from "@/features/champions/components/item-sprite";
import { PokemonTile } from "@/features/champions/components/pokemon-tile";
import { RankingList } from "@/features/champions/components/ranking-list";
import { TeamCard } from "@/features/champions/components/team-card";
import { TierBadge, Trend } from "@/features/champions/components/tier-badge";
import { useChampionsTeams } from "@/features/champions/hooks/use-champions";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { formatShare, formatWinRate } from "@/features/champions/utils/format";
import { getHighlights } from "@/features/champions/utils/highlights";
import { CardMetric } from "@/features/pokemon/components/catalog/pokemon-card";

function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="glass-panel min-w-0 rounded-3xl p-4 sm:p-5">
      <SectionTitle action={action}>{title}</SectionTitle>
      {children}
    </section>
  );
}

function WinningTeams({ data }: { data: ChampionsData }) {
  const teams = useChampionsTeams();
  if (teams.isError) return null;
  return (
    <section>
      <SectionTitle action={<SeeAllLink href="/champions/teams">All teams</SeeAllLink>}>
        Winning teams
      </SectionTitle>
      <div className="grid items-start gap-3 lg:grid-cols-3">
        {teams.data
          ? teams.data.slice(0, 3).map((team) => <TeamCard key={team.index} team={team} data={data} />)
          : Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-[9.5rem] rounded-3xl" />
            ))}
      </div>
    </section>
  );
}

function PopularItems({ data }: { data: ChampionsData }) {
  const items = [...data.itemUsage]
    .sort(([, a], [, b]) => b.count - a.count)
    .flatMap(([id, { count }]) => {
      const item = data.items.get(id);
      return item ? [{ item, share: count / data.totals.teams }] : [];
    })
    .slice(0, 4);
  return (
    <ul className="grid grid-cols-2 gap-2">
      {items.map(({ item, share }) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => openEntry("item", item.id)}
            className="flex w-full items-center gap-2 rounded-2xl bg-muted/60 p-2 text-left transition-[background-color,scale] outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring active:scale-97"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card">
              <ItemSprite item={item} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold">{item.name}</span>
              <span className="font-heading text-xs font-bold text-muted-foreground tabular-nums">
                {formatShare(share)} of teams
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Hub({ data }: { data: ChampionsData }) {
  const { mostUsed, topTier, rising, topMegas } = useMemo(() => getHighlights(data), [data]);
  const highestTrend = rising[0]?.stats.trend ?? 1;

  return (
    <div className="space-y-8 lg:space-y-10">
      <ArenaBanner data={data} podium={mostUsed.slice(0, 3)} />
      <SectionLinks />

      <section>
        <SectionTitle action={<SeeAllLink href="/champions/tier-list">Tier list</SeeAllLink>}>
          Best win rates
        </SectionTitle>
        <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 pt-1 pb-5 sm:-mx-6 sm:scroll-px-6 sm:gap-3.5 sm:px-6 lg:mask-[linear-gradient(90deg,transparent,#000_1.5rem,#000_calc(100%-5rem),transparent)]">
          {topTier.map(({ pokemon, tier, winRate }, index) => (
            <li key={pokemon.id} className="h-[12.5rem] w-[10.25rem] shrink-0 snap-start lg:h-56 lg:w-[11.5rem]">
              <ChampionsCard
                pokemon={pokemon}
                tier={tier}
                eager={index < 3}
                metric={<CardMetric label="Win" value={formatWinRate(winRate)} />}
              />
            </li>
          ))}
        </ul>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
        <Panel
          title="Most used"
          action={<SeeAllLink href="/champions/pokemon">All Pokémon</SeeAllLink>}
        >
          <RankingList
            entries={mostUsed.map(({ pokemon, stats }) => ({
              pokemon,
              bar: stats.usage,
              value: formatShare(stats.usage),
              detail: <Trend value={stats.trend} />,
            }))}
          />
        </Panel>
        <div className="grid gap-4 lg:gap-5">
          {rising.length > 0 ? (
            <Panel title="On the rise">
              <RankingList
                entries={rising.map(({ pokemon, stats }) => ({
                  pokemon,
                  bar: stats.trend / highestTrend,
                  value: <Trend value={stats.trend} className="text-sm" />,
                }))}
              />
              <p className="mt-2 px-1.5 text-[11px] text-muted-foreground">
                Percentage points gained in the second half of the season.
              </p>
            </Panel>
          ) : null}
          <Panel
            title="Popular items"
            action={<SeeAllLink href="/champions/items">All items</SeeAllLink>}
          >
            <PopularItems data={data} />
          </Panel>
        </div>
      </div>

      <section>
        <SectionTitle
          action={<SeeAllLink href="/champions/tier-list?format=megas">All megas</SeeAllLink>}
        >
          Top Mega Evolutions
        </SectionTitle>
        <ul className="grid grid-cols-4 gap-2 lg:grid-cols-8 lg:gap-3">
          {topMegas.map(({ pokemon, stats }) => (
            <li key={pokemon.id}>
              <PokemonTile
                pokemon={pokemon}
                corner={stats.tier ? <TierBadge tier={stats.tier} /> : null}
                caption={formatWinRate(stats.winRate)}
                className="h-full"
              />
            </li>
          ))}
        </ul>
      </section>

      <WinningTeams data={data} />

      <section>
        <SectionTitle action={<SeeAllLink href="/champions/teams?view=duos">All duos</SeeAllLink>}>
          Best duos
        </SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.cores.pairs.slice(0, 6).map((core) => (
            <CoreCard key={core.members.join()} core={core} data={data} />
          ))}
        </div>
      </section>
    </div>
  );
}

function HubSkeleton() {
  return (
    <div className="space-y-8" aria-busy aria-label="Loading">
      <Skeleton className="h-[26rem] rounded-[2rem] lg:rounded-[2.5rem]" />
      <div className="grid grid-cols-4 gap-x-2 gap-y-3.5 lg:grid-cols-8">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="mx-auto size-14 rounded-[1.25rem] lg:size-16" />
        ))}
      </div>
      <Skeleton className="h-52 rounded-3xl" />
    </div>
  );
}

export function HubView() {
  return <ChampionsPage skeleton={<HubSkeleton />}>{(data) => <Hub data={data} />}</ChampionsPage>;
}
