"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import type { BattleFormat, StatSpread } from "@/lib/data/battle-data";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { rankedUsageQuery } from "@/features/champions/api/queries";
import { ItemSprite } from "@/features/champions/components/item-sprite";
import { PokemonTile } from "@/features/champions/components/pokemon-tile";
import { UsageList, type UsageRow } from "@/features/champions/components/usage-list";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { formatShare } from "@/features/champions/utils/format";
import { getNature, MAX_STAT_POINTS } from "@/features/champions/utils/stats";
import { describeNature } from "@/features/champions/utils/stats-labels";
import { PanelSection } from "@/features/pokemon/components/detail/panel-section";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { getTypeColor } from "@/features/pokemon/utils/format";
import { STAT_ORDER, STAT_SHORT_LABELS } from "@/features/pokemon/utils/stats-calculator";

type Source = "tournaments" | BattleFormat;

const SOURCE_OPTIONS: { value: Source; label: string }[] = [
  { value: "tournaments", label: "Tournaments" },
  { value: "Doubles", label: "Doubles" },
  { value: "Singles", label: "Singles" },
];

type Share = { id: string; share: number; name?: string };

type UsageData = {
  moves: readonly Share[];
  items: readonly Share[];
  abilities: readonly Share[];
  natures: readonly Share[];
  spreads?: readonly StatSpread[];
  mates?: readonly { id: string }[];
};

function SpreadList({ spreads }: { spreads: readonly StatSpread[] }) {
  return (
    <ul className="space-y-2">
      {spreads.slice(0, 6).map((spread, index) => (
        <li key={index} className="flex items-center gap-2.5">
          <span className="grid min-w-0 flex-1 grid-cols-6 gap-1">
            {STAT_ORDER.map((stat) => {
              const points = spread.points[stat];
              return (
                <span
                  key={stat}
                  className="rounded-lg py-1.5 text-center leading-none"
                  style={{
                    background: `color-mix(in oklab, var(--primary) ${Math.round((points / MAX_STAT_POINTS) * 38)}%, var(--muted))`,
                  }}
                >
                  <span className="block text-[10px] font-medium opacity-80">
                    {STAT_SHORT_LABELS[stat]}
                  </span>
                  <span
                    className={`mt-1 block font-heading text-sm font-bold tabular-nums ${points === 0 ? "opacity-60" : ""}`}
                  >
                    {points}
                  </span>
                </span>
              );
            })}
          </span>
          <span className="w-11 text-right font-heading text-sm font-bold tabular-nums">
            {formatShare(spread.share)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function UsageGrid({ usage, data }: { usage: UsageData; data: ChampionsData }) {
  const moves = usage.moves.map(({ id, name, share }): UsageRow => {
    const move = data.moves.get(id);
    return {
      key: id,
      share,
      label: move?.name ?? name ?? id,
      icon: <TypeIcon type={move?.type ?? "normal"} className="size-7" />,
      color: move ? getTypeColor(move.type) : undefined,
      onSelect: move ? () => openEntry("move", id) : undefined,
    };
  });
  const items = usage.items.map(({ id, name, share }): UsageRow => {
    const item = data.items.get(id);
    return {
      key: id,
      share,
      label: item?.name ?? name ?? id,
      icon: <ItemSprite item={item} />,
      onSelect: item ? () => openEntry("item", id) : undefined,
    };
  });
  const abilities = usage.abilities.map(({ id, name, share }): UsageRow => {
    const ability = data.abilities.get(id);
    return {
      key: id,
      share,
      label: ability?.name ?? name ?? id,
      onSelect: ability ? () => openEntry("ability", id) : undefined,
    };
  });
  const natures = usage.natures.map(
    ({ id, share }): UsageRow => ({
      key: id,
      share,
      label: getNature(id).name,
      detail: describeNature(id) ?? "No stat change",
    }),
  );
  const mates = (usage.mates ?? []).flatMap(({ id }) => data.byId.get(id) ?? []);

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <div className="space-y-4">
        <PanelSection title="Moves">
          <UsageList rows={moves} initial={8} />
        </PanelSection>
        <PanelSection title="Abilities">
          <UsageList rows={abilities} />
        </PanelSection>
      </div>
      <div className="space-y-4">
        <PanelSection title="Items">
          <UsageList rows={items} />
        </PanelSection>
        {usage.spreads ? (
          <PanelSection title="Stat points">
            <SpreadList spreads={usage.spreads} />
          </PanelSection>
        ) : null}
        <PanelSection title="Natures">
          <UsageList rows={natures} initial={4} />
        </PanelSection>
      </div>
      {mates.length > 0 ? (
        <PanelSection title="Common teammates" className="xl:col-span-2">
          <div className="grid grid-cols-5 gap-2 max-sm:grid-cols-4">
            {mates.slice(0, 10).map((mate) => (
              <PokemonTile key={mate.id} pokemon={mate} className="max-sm:nth-[n+9]:hidden" />
            ))}
          </div>
        </PanelSection>
      ) : null}
    </div>
  );
}

function UsageSkeleton() {
  return (
    <div className="grid gap-4 xl:grid-cols-2" aria-busy aria-label="Loading usage">
      <Skeleton className="h-96 rounded-3xl" />
      <Skeleton className="h-80 rounded-3xl" />
    </div>
  );
}

function RankedUsage({
  data,
  pokemon,
  format,
}: {
  data: ChampionsData;
  pokemon: ChampionsPokemon;
  format: BattleFormat;
}) {
  const query = useQuery(rankedUsageQuery(pokemon.species, format));
  if (query.isPending) return <UsageSkeleton />;
  if (query.isError) {
    return (
      <ErrorState
        title="Couldn't load the ranked data"
        message="It comes live from Pokémon Champions Battle Data. Check your connection and try again."
        onRetry={() => void query.refetch()}
        retrying={query.isFetching}
      />
    );
  }
  if (!query.data) {
    return (
      <EmptyState
        title={`Not ranked in ${format}`}
        description={`${pokemon.name} is too rare in Ranked ${format} for the game to show its numbers.`}
      />
    );
  }
  return <UsageGrid usage={query.data} data={data} />;
}

/** Most common moves, items, abilities, natures and stat points. */
export function UsagePanel({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const [source, setSource] = useState<Source>("tournaments");
  const usage = data.usage.get(pokemon.species);

  return (
    <div className="space-y-4">
      <div>
        <Segmented
          label="Where the numbers come from"
          options={SOURCE_OPTIONS}
          value={source}
          onChange={setSource}
        />
        <p className="mt-2 px-1 text-xs text-pretty text-muted-foreground">
          {source === "tournaments"
            ? `Share of ${(usage?.count ?? 0).toLocaleString("en-US")} tournament teams with ${data.byId.get(pokemon.species)?.name ?? pokemon.name}.`
            : `Ranked ${source} in the game, updated daily.`}
        </p>
      </div>
      {source !== "tournaments" ? (
        <RankedUsage key={source} data={data} pokemon={pokemon} format={source} />
      ) : usage ? (
        <UsageGrid usage={usage} data={data} />
      ) : (
        <EmptyState
          title="Not seen in tournaments"
          description={`No tournament team has used ${pokemon.name} this season. The ranked tabs may have numbers.`}
        />
      )}
    </div>
  );
}
