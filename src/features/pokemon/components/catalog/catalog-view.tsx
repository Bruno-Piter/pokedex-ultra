"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, SlidersHorizontal } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { DexSearch } from "@/components/layout/dex-search";
import { Header } from "@/components/layout/header";
import { PageTransition } from "@/components/layout/page-transition";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/features/pokemon/state/favorites";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useCatalog, useMovesIndex } from "@/features/pokemon/hooks/use-catalog";
import { useCatalogLayout } from "@/features/pokemon/state/catalog-layout";
import {
  resetCatalogFilters,
  setCatalogFilters,
  useCatalogFilters,
} from "@/features/pokemon/state/catalog-view-store";
import {
  countActiveFilters,
  filterAndSortCatalog,
} from "@/features/pokemon/utils/catalog-filters";
import { titleCase } from "@/features/pokemon/utils/format";
import { ListColumnsHeader } from "@/features/pokemon/components/catalog/list-columns-header";
import { PokemonList } from "@/features/pokemon/components/catalog/pokemon-list";
import {
  CardGridSkeleton,
  RowListSkeleton,
} from "@/features/pokemon/components/catalog/pokemon-list-skeleton";
import { ResultsBar } from "@/features/pokemon/components/catalog/results-bar";
import { FilterSheet } from "@/features/pokemon/components/filters/filter-sheet";
import { FilterSidebar } from "@/features/pokemon/components/filters/filter-sidebar";
import { QuickTypes } from "@/features/pokemon/components/filters/quick-types";
import { defineText } from "@/lib/i18n/language";
import { usePageTitle, useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    filters: "Filters",
    filtersActive: (count: number) => `Filters (${count} active)`,
    showFavorites: "Show favorites",
    showAll: "Show all Pokémon",
    list: "Pokémon list",
    errorTitle: "Couldn't load the Pokédex",
    errorMessage: "The Pokémon list didn't download. Check your connection and try again.",
    noFavorites: "No favorites yet",
    noFavoritesHint: "Open a Pokémon and tap the heart beside its picture to keep it here.",
    notFound: "No Pokémon found",
    noMatch: (search: string) => `Nothing matches “${search}” with the current filters.`,
    noMoves: "No Pokémon can learn all of the selected moves together.",
    removeFilters: "Try removing a filter or two.",
    clear: "Clear filters",
  },
  pt: {
    filters: "Filtros",
    filtersActive: (count) => `Filtros (${count} ${count === 1 ? "ativo" : "ativos"})`,
    showFavorites: "Mostrar favoritos",
    showAll: "Mostrar todos os Pokémon",
    list: "Lista de Pokémon",
    errorTitle: "Não foi possível carregar a Pokédex",
    errorMessage: "A lista de Pokémon não foi baixada. Confira sua conexão e tente de novo.",
    noFavorites: "Nenhum favorito ainda",
    noFavoritesHint: "Abra um Pokémon e toque no coração ao lado da imagem para guardá-lo aqui.",
    notFound: "Nenhum Pokémon encontrado",
    noMatch: (search) => `Nada corresponde a “${search}” com os filtros atuais.`,
    noMoves: "Nenhum Pokémon aprende todos os golpes escolhidos juntos.",
    removeFilters: "Tente remover um ou dois filtros.",
    clear: "Limpar filtros",
  },
  ja: {
    filters: "絞り込み",
    filtersActive: (count) => `絞り込み（${count}件）`,
    showFavorites: "お気に入りを表示",
    showAll: "すべてのポケモンを表示",
    list: "ポケモン一覧",
    errorTitle: "図鑑を読み込めませんでした",
    errorMessage: "ポケモンの一覧を取得できませんでした。接続を確かめて、もう一度試してください。",
    noFavorites: "お気に入りはまだありません",
    noFavoritesHint: "ポケモンを開いて、画像の横のハートをタップするとここに残ります。",
    notFound: "ポケモンが見つかりません",
    noMatch: (search) => `今の条件では「${search}」に合うものがありません。`,
    noMoves: "選んだ技をすべて覚えるポケモンはいません。",
    removeFilters: "条件を一つか二つ外してみてください。",
    clear: "条件を消す",
  },
});

function FavoritesButton({ active }: { active: boolean }) {
  const t = useText(TEXT);
  const label = active ? t.showAll : t.showFavorites;
  return (
    <Button
      variant="outline"
      onClick={() => setCatalogFilters({ favorites: !active })}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className="size-11 rounded-2xl lg:size-10 lg:rounded-xl"
    >
      <Heart className={cn("size-[1.15rem]", active && "fill-[#ff4d6d] text-[#ff4d6d]")} />
    </Button>
  );
}

function FiltersButton({ count, onClick }: { count: number; onClick: () => void }) {
  const t = useText(TEXT);
  return (
    <Button
      variant="outline"
      onClick={onClick}
      className="relative h-11 gap-2 rounded-2xl px-3.5 lg:hidden"
      aria-label={count > 0 ? t.filtersActive(count) : t.filters}
    >
      <SlidersHorizontal className="size-4" />
      <span className="hidden text-sm font-semibold sm:inline">{t.filters}</span>
      <AnimatePresence>
        {count > 0 ? (
          <motion.span
            key={count}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: "spring", stiffness: 600, damping: 22 }}
            className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-md"
          >
            {count > 9 ? "9+" : count}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </Button>
  );
}

export function CatalogView() {
  const t = useText(TEXT);
  usePageTitle("");
  const filters = useCatalogFilters();
  const favorites = useFavorites();
  const catalog = useCatalog();
  const movesIndex = useMovesIndex();
  const isLarge = useMediaQuery("(min-width: 1024px)", true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [layout, setLayout] = useCatalogLayout();

  const results = useMemo(
    () => (catalog.data ? filterAndSortCatalog(catalog.data.list, filters, favorites) : []),
    [catalog.data, filters, favorites],
  );

  const moveLabel = useCallback(
    (slug: string) => movesIndex.data?.moves.get(slug)?.label ?? titleCase(slug),
    [movesIndex.data],
  );

  const moveNames = catalog.data?.moveNames ?? [];
  const activeCount = countActiveFilters(filters);
  const noFavorites = filters.favorites && favorites.size === 0;

  return (
    <>
      <Header
        search={
          <DexSearch value={filters.search} onChange={(search) => setCatalogFilters({ search })} />
        }
        actions={
          <>
            <FavoritesButton active={filters.favorites} />
            <FiltersButton count={activeCount} onClick={() => setSheetOpen(true)} />
          </>
        }
      />

      <PageTransition>
        <main className="mx-auto w-full max-w-[96rem] px-safe pt-1.5 pb-dock lg:pt-6">
          <h1 className="sr-only">Pokédex</h1>
          <QuickTypes
            value={filters.types}
            onChange={(types) => setCatalogFilters({ types })}
            className="mb-3 lg:hidden"
          />
          <div className="lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-6">
            {isLarge ? (
              <div className="hidden lg:block">
                <FilterSidebar filters={filters} moveNames={moveNames} />
              </div>
            ) : null}

            <section className="min-w-0" aria-label={t.list}>
              {catalog.isPending ? (
                <>
                  <div className="mb-3 h-10 w-44 skeleton-shimmer rounded-xl" />
                  {layout === "cards" ? <CardGridSkeleton /> : <RowListSkeleton />}
                </>
              ) : catalog.isError ? (
                <ErrorState
                  title={t.errorTitle}
                  message={t.errorMessage}
                  onRetry={() => void catalog.refetch()}
                  retrying={catalog.isFetching}
                />
              ) : (
                <>
                  <ResultsBar
                    count={results.length}
                    total={catalog.data.list.length}
                    filters={filters}
                    moveLabel={moveLabel}
                    layout={layout}
                    onLayoutChange={setLayout}
                  />
                  {noFavorites ? (
                    <EmptyState
                      title={t.noFavorites}
                      description={t.noFavoritesHint}
                      action={
                        <Button
                          onClick={() => setCatalogFilters({ favorites: false })}
                          className="mt-1 h-10 rounded-xl px-4"
                        >
                          {t.showAll}
                        </Button>
                      }
                    />
                  ) : results.length === 0 ? (
                    <EmptyState
                      title={t.notFound}
                      description={
                        filters.search.trim()
                          ? t.noMatch(filters.search.trim())
                          : filters.moves.length > 1
                            ? t.noMoves
                            : t.removeFilters
                      }
                      action={
                        <Button
                          onClick={() => resetCatalogFilters({ everything: true })}
                          className="mt-1 h-10 rounded-xl px-4"
                        >
                          {t.clear}
                        </Button>
                      }
                    />
                  ) : (
                    <>
                      {layout === "table" ? <ListColumnsHeader filters={filters} /> : null}
                      <PokemonList
                        items={results}
                        abilities={catalog.data.abilities}
                        filters={filters}
                        layout={layout}
                      />
                    </>
                  )}
                </>
              )}
            </section>
          </div>
        </main>
      </PageTransition>

      {!isLarge ? (
        <FilterSheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          filters={filters}
          moveNames={moveNames}
          resultCount={results.length}
        />
      ) : null}
      <ScrollToTop />
    </>
  );
}
