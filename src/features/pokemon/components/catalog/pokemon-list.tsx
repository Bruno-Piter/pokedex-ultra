"use client";

import { useCallback, useMemo } from "react";
import { VirtualGrid, type GridLayout } from "@/components/layout/virtual-grid";
import type { AbilityInfo, CatalogPokemon } from "@/lib/data/catalog";
import type { StatFilterStat } from "@/features/pokemon/types";
import type { CatalogLayout } from "@/features/pokemon/state/catalog-layout";
import { catalogScroll } from "@/features/pokemon/state/catalog-view-store";
import type { FilterState } from "@/features/pokemon/utils/catalog-filters";
import { PokemonCard } from "@/features/pokemon/components/catalog/pokemon-card";
import { PokemonRow } from "@/features/pokemon/components/catalog/pokemon-row";
import {
  getCardGrid,
  ROW_GAP,
  ROW_HEIGHT,
} from "@/features/pokemon/components/catalog/row-layout";

type PokemonListProps = {
  items: CatalogPokemon[];
  abilities: ReadonlyMap<string, AbilityInfo>;
  filters: FilterState;
  layout: CatalogLayout;
};

const getPokemonKey = (pokemon: CatalogPokemon) => pokemon.id;

const getTableLayout = (): GridLayout => ({
  columns: 1,
  gap: ROW_GAP,
  height: window.matchMedia("(min-width: 768px)").matches ? ROW_HEIGHT.desktop : ROW_HEIGHT.mobile,
});

function filterSignature(filters: FilterState): string {
  return JSON.stringify([
    filters.search.trim().toLowerCase(),
    filters.types,
    filters.generation,
    filters.showForms,
    filters.favorites,
    filters.sort,
    filters.sortStats,
    filters.direction,
    filters.moves,
  ]);
}

export function PokemonList({ items, abilities, filters, layout }: PokemonListProps) {
  const { sort, sortStats } = filters;
  const highlightedStats = useMemo<StatFilterStat[]>(
    () => (sort === "stats" ? (sortStats.length ? sortStats : ["bst"]) : []),
    [sort, sortStats],
  );

  const renderItem = useCallback(
    (pokemon: CatalogPokemon, enterDelay: number | null) =>
      layout === "cards" ? (
        <PokemonCard pokemon={pokemon} highlightedStats={highlightedStats} enterDelay={enterDelay} />
      ) : (
        <PokemonRow
          pokemon={pokemon}
          abilities={abilities}
          highlightedStats={highlightedStats}
          enterDelay={enterDelay}
        />
      ),
    [layout, abilities, highlightedStats],
  );

  return (
    <VirtualGrid
      items={items}
      getKey={getPokemonKey}
      getLayout={layout === "cards" ? getCardGrid : getTableLayout}
      renderItem={renderItem}
      signature={filterSignature(filters)}
      scroll={filters.favorites ? catalogScroll.favorites : catalogScroll.all}
    />
  );
}
