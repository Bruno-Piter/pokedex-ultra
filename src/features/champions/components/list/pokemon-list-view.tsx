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
  getListSorts,
  type FormFilter,
} from "@/features/champions/utils/pokemon-list";
import { CardMetric } from "@/features/pokemon/components/catalog/pokemon-card";
import { CardGridSkeleton } from "@/features/pokemon/components/catalog/pokemon-list-skeleton";
import { getCardGrid } from "@/features/pokemon/components/catalog/row-layout";
import { QuickTypes } from "@/features/pokemon/components/filters/quick-types";
import { FORMAT_NAMES } from "@/features/champions/utils/stats-labels";
import { defineText } from "@/lib/i18n/language";
import { useLanguage } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    tabTitle: "Champions Pokémon",
    heading: "Pokémon in Champions",
    count: (regulation: string) => `Pokémon in ${regulation}`,
    empty: "No Pokémon found",
    emptyHint: "Nobody in Pokémon Champions matches this search and these filters.",
    clear: "Clear filters",
    forms: "Forms",
    all: "All",
    regular: "Regular",
  },
  pt: {
    tabTitle: "Pokémon do Champions",
    heading: "Pokémon no Champions",
    count: (regulation) => `Pokémon em ${regulation}`,
    empty: "Nenhum Pokémon encontrado",
    emptyHint: "Ninguém no Pokémon Champions combina com esta busca e estes filtros.",
    clear: "Limpar filtros",
    forms: "Formas",
    all: "Todos",
    regular: "Normais",
  },
  ja: {
    tabTitle: "チャンピオンズのポケモン",
    heading: "チャンピオンズのポケモン",
    count: (regulation) => `匹（${regulation}）`,
    empty: "ポケモンが見つかりません",
    emptyHint: "この検索と条件に合うポケモンは、チャンピオンズにいません。",
    clear: "条件を消す",
    forms: "すがた",
    all: "すべて",
    regular: "通常",
  },
});

const getKey = (pokemon: ChampionsPokemon) => pokemon.id;

function PokemonGrid({ data }: { data: ChampionsData }) {
  const [language] = useLanguage();
  const t = TEXT[language];
  const filters = useListFilters();
  const results = useMemo(() => filterChampions(data, filters), [data, filters]);
  const { sort } = filters;

  const renderItem = useCallback(
    (pokemon: ChampionsPokemon, enterDelay: number | null) => {
      const metric = getListMetric(data, pokemon, sort, language);
      return (
        <ChampionsCard
          pokemon={pokemon}
          tier={getPerformance(data, pokemon)?.tier}
          metric={metric ? <CardMetric {...metric} /> : null}
          enterDelay={enterDelay}
        />
      );
    },
    [data, sort, language],
  );

  return (
    <>
      <p className="mb-3 px-1 text-sm text-muted-foreground" aria-live="polite">
        <AnimatedNumber
          value={results.length}
          className="font-heading text-lg font-extrabold text-foreground tabular-nums"
        />{" "}
        {t.count(data.regulation.name)}
      </p>
      {results.length === 0 ? (
        <EmptyState
          title={t.empty}
          description={t.emptyHint}
          action={
            <Button onClick={resetListFilters} className="mt-1 h-10 rounded-xl px-4">
              {t.clear}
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
  const [language] = useLanguage();
  const t = TEXT[language];
  const filters = useListFilters();
  const forms: { value: FormFilter; label: string }[] = [
    { value: "all", label: t.all },
    { value: "pokemon", label: t.regular },
    { value: "megas", label: FORMAT_NAMES[language].megas },
  ];
  return (
    <ChampionsPage
      tabTitle={t.tabTitle}
      className="max-w-[96rem]"
      search={
        <DexSearch value={filters.search} onChange={(search) => setListFilters({ search })} />
      }
      toolbar={
        <>
          <h1 className="sr-only">{t.heading}</h1>
          <QuickTypes
            value={filters.types}
            onChange={(types) => setListFilters({ types })}
            className="mb-2 xl:justify-center"
          />
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <Segmented
              label={t.forms}
              options={forms}
              value={filters.forms}
              onChange={(forms) => setListFilters({ forms })}
              className="max-sm:flex-1"
            />
            <SortSelect
              options={getListSorts(language)}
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
