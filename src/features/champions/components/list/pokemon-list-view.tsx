"use client";

import { useCallback, useMemo } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { DexSearch } from "@/components/layout/dex-search";
import { VirtualGrid } from "@/components/layout/virtual-grid";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { ChampionsCard } from "@/features/champions/components/champions-card";
import { ChampionsPage } from "@/features/champions/components/champions-page";
import { SortSelect } from "@/features/champions/components/sort-select";
import {
  listScroll,
  resetListFilters,
  setListFilters,
  useListFilters,
} from "@/features/champions/state/pokemon-list";
import { getPerformance } from "@/features/champions/utils/performance";
import {
  filterChampions,
  getListMetric,
  LIST_SORTS,
  type FormFilter,
} from "@/features/champions/utils/pokemon-list";
import { CardMetric } from "@/features/pokemon/components/catalog/pokemon-card";
import { CardGridSkeleton } from "@/features/pokemon/components/catalog/pokemon-list-skeleton";
import { getCardGrid } from "@/features/pokemon/components/catalog/row-layout";
import { QuickTypes } from "@/features/pokemon/components/filters/quick-types";

const FORM_OPTIONS: { value: FormFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pokemon", label: "Regular" },
  { value: "megas", label: "Megas" },
];

const getKey = (pokemon: ChampionsPokemon) => pokemon.id;

function PokemonGrid({ data }: { data: ChampionsData }) {
  const filters = useListFilters();
  const results = useMemo(() => filterChampions(data, filters), [data, filters]);
  const { sort } = filters;

  const renderItem = useCallback(
    (pokemon: ChampionsPokemon, enterDelay: number | null) => {
      const metric = getListMetric(data, pokemon, sort);
      return (
        <ChampionsCard
          pokemon={pokemon}
          tier={getPerformance(data, pokemon)?.tier}
          metric={metric ? <CardMetric {...metric} /> : null}
          enterDelay={enterDelay}
        />
      );
    },
    [data, sort],
  );

  return (
    <>
      <p className="mb-3 px-1 text-sm text-muted-foreground" aria-live="polite">
        <AnimatedNumber
          value={results.length}
          className="font-heading text-lg font-extrabold text-foreground tabular-nums"
        />{" "}
        Pokémon in {data.regulation.name}
      </p>
      {results.length === 0 ? (
        <EmptyState
          title="No Pokémon found"
          description="Nobody in Pokémon Champions matches this search and these filters."
          action={
            <Button onClick={resetListFilters} className="mt-1 h-10 rounded-xl px-4">
              Clear filters
            </Button>
          }
        />
      ) : (
        <VirtualGrid
          items={results}
          getKey={getKey}
          getLayout={getCardGrid}
          renderItem={renderItem}
          signature={JSON.stringify(filters)}
          scroll={listScroll}
        />
      )}
    </>
  );
}

export function PokemonListView() {
  const filters = useListFilters();
  return (
    <ChampionsPage
      className="max-w-[96rem]"
      search={
        <DexSearch value={filters.search} onChange={(search) => setListFilters({ search })} />
      }
      toolbar={
        <>
          <h1 className="sr-only">Pokémon in Champions</h1>
          <QuickTypes
            value={filters.types}
            onChange={(types) => setListFilters({ types })}
            className="mb-2 xl:justify-center"
          />
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <Segmented
              label="Forms"
              options={FORM_OPTIONS}
              value={filters.forms}
              onChange={(forms) => setListFilters({ forms })}
              className="max-sm:flex-1"
            />
            <SortSelect
              options={LIST_SORTS}
              value={filters.sort}
              onChange={(sort) => setListFilters({ sort, reversed: false })}
              reversed={filters.reversed}
              onReverse={(reversed) => setListFilters({ reversed })}
            />
          </div>
        </>
      }
      skeleton={<CardGridSkeleton />}
    >
      {(data) => <PokemonGrid data={data} />}
    </ChampionsPage>
  );
}
