"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Suspense, useEffect } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { BackButton } from "@/components/layout/back-button";
import { DetailLayout } from "@/components/layout/detail-layout";
import { Header } from "@/components/layout/header";
import { PageTransition } from "@/components/layout/page-transition";
import { SPECIAL_LABELS } from "@/features/pokemon/components/catalog/pokemon-card";
import { useOwnEntry } from "@/features/pokemon/hooks/use-game-text";
import { useBackNavigation } from "@/hooks/use-back-navigation";
import { defineText } from "@/lib/i18n/language";
import { useLanguage, usePageTitle, useText } from "@/lib/i18n/use-language";
import { isNotFoundError } from "@/lib/pokeapi/errors";
import { InChampions } from "@/features/champions/components/in-champions";
import { movesIndexQuery } from "@/features/pokemon/api/queries";
import { usePokemonDetail } from "@/features/pokemon/hooks/use-pokemon-detail";
import { FORM_KIND_LABELS } from "@/features/pokemon/components/catalog/pokemon-row";
import { DetailHeaderFallback } from "@/features/pokemon/components/detail/detail-header-fallback";
import { DetailSkeleton } from "@/features/pokemon/components/detail/detail-skeleton";
import { DETAIL_TABS, useDetailTab } from "@/features/pokemon/components/detail/detail-tabs";
import { useDexNavigation } from "@/features/pokemon/components/detail/dex-neighbors";
import { EvolutionPanel } from "@/features/pokemon/components/detail/evolution-panel";
import { NeighborLinks } from "@/features/pokemon/components/detail/neighbor-links";
import { MovesPanel } from "@/features/pokemon/components/detail/moves-panel";
import { OverviewPanel } from "@/features/pokemon/components/detail/overview-panel";
import { QuickFacts } from "@/features/pokemon/components/detail/quick-facts";
import { StatsPanel } from "@/features/pokemon/components/detail/stats-panel";
import { HeroChip, PokemonHero } from "@/features/pokemon/components/pokemon-hero";
import { getPokemonTypeColors } from "@/features/pokemon/utils/format";

const TEXT = defineText({
  en: {
    notFound: "Pokémon not found",
    notFoundHint: (name: string) => `There's no Pokémon called “${name}”.`,
    error: "Couldn't load this Pokémon",
    browse: "Browse Pokédex",
    details: "Pokémon details",
  },
  pt: {
    notFound: "Pokémon não encontrado",
    notFoundHint: (name) => `Não existe um Pokémon chamado “${name}”.`,
    error: "Não foi possível carregar este Pokémon",
    browse: "Navegar pela Pokédex",
    details: "Detalhes do Pokémon",
  },
  ja: {
    notFound: "ポケモンが見つかりません",
    notFoundHint: (name) => `「${name}」というポケモンはいません。`,
    error: "このポケモンを読み込めませんでした",
    browse: "図鑑をめくる",
    details: "ポケモンの詳細",
  },
});

function PokemonDetail({ idParam }: { idParam: string }) {
  const [language] = useLanguage();
  const t = TEXT[language];
  const specialLabels = useText(SPECIAL_LABELS);
  const formLabels = useText(FORM_KIND_LABELS);
  const { catalog, entry, pokemon, species, summary } = usePokemonDetail(idParam);
  const own = useOwnEntry(summary?.speciesId);
  const [tab, setTab] = useDetailTab();
  const neighbors = useDexNavigation(catalog.data, summary?.speciesId ?? 0, tab);
  const queryClient = useQueryClient();
  const goBack = useBackNavigation();

  // Moves data is static and small: fetch it in the background.
  useEffect(() => {
    const timer = setTimeout(() => void queryClient.prefetchQuery(movesIndexQuery(language)), 1200);
    return () => clearTimeout(timer);
  }, [queryClient, language]);

  usePageTitle(summary?.displayName);

  if (!summary) {
    const notFound =
      isNotFoundError(pokemon.error) && (catalog.isError || (catalog.isSuccess && !entry));
    if (!notFound && (!pokemon.isError || catalog.isPending)) {
      return (
        <>
          <Header page={{ title: "", onBack: goBack }} />
          <DetailSkeleton />
        </>
      );
    }
    return (
      <>
        <Header />
        <main className="mx-auto max-w-xl px-safe pt-10 pb-dock">
          {notFound ? (
            <EmptyState
              title={t.notFound}
              description={t.notFoundHint(decodeURIComponent(idParam))}
              action={<BackButton onClick={goBack} />}
            />
          ) : (
            <ErrorState
              title={t.error}
              onRetry={() => {
                void pokemon.refetch();
                if (catalog.isError) void catalog.refetch();
              }}
              retrying={pokemon.isFetching}
            />
          )}
        </main>
      </>
    );
  }

  const base =
    summary.form && catalog.data ? catalog.data.bySpecies.get(summary.speciesId) : undefined;

  return (
    <>
      <Header page={{ title: summary.displayName, onBack: goBack }} />
      <PageTransition key={summary.id}>
        <DetailLayout
          colors={getPokemonTypeColors(summary.types)}
          toolbar={
            <>
              <BackButton onClick={goBack} />
              <NeighborLinks {...neighbors} label={t.browse} />
            </>
          }
          hero={
            <PokemonHero
              id={summary.id}
              name={summary.displayName}
              species={summary.speciesId}
              types={summary.types}
              sprites={summary.sprites}
              subtitle={own?.kind ?? species.data?.genus ?? "\u00a0"}
              navigation={neighbors}
              badges={
                <>
                  {summary.form ? <HeroChip>{formLabels[summary.form.kind]}</HeroChip> : null}
                  {summary.legendary || summary.mythical ? (
                    <HeroChip className="bg-amber-300 text-amber-950">
                      {summary.mythical ? specialLabels.mythical : specialLabels.legendary}
                    </HeroChip>
                  ) : null}
                </>
              }
            />
          }
          intro={
            <>
              <QuickFacts summary={summary} />
              <InChampions pokemonId={summary.id} slug={summary.name} />
            </>
          }
          tabs={DETAIL_TABS}
          tab={tab}
          onTabChange={setTab}
          tabsLabel={t.details}
        >
          {tab === "overview" ? (
            <OverviewPanel summary={summary} species={species} abilities={catalog.data?.abilities} />
          ) : null}
          {tab === "stats" ? <StatsPanel summary={summary} /> : null}
          {tab === "moves" ? (
            <MovesPanel
              pokemon={pokemon}
              displayName={summary.displayName}
              base={base ? { id: base.id, displayName: base.displayName } : undefined}
            />
          ) : null}
          {tab === "evolution" ? (
            <EvolutionPanel
              currentId={summary.id}
              displayName={summary.displayName}
              catalog={catalog}
              species={species}
            />
          ) : null}
        </DetailLayout>
      </PageTransition>
    </>
  );
}

/**
 * The skeleton is only for pages opened directly. The boundary lives in here, and
 * the route has no loading.tsx, so that a page opened from a list replaces it when
 * ready: with a skeleton in between, the screen flashes.
 */
export function PokemonDetailView({ idParam }: { idParam: string }) {
  return (
    <Suspense
      fallback={
        <>
          <DetailHeaderFallback />
          <DetailSkeleton />
        </>
      }
    >
      <PokemonDetail idParam={idParam} />
    </Suspense>
  );
}
