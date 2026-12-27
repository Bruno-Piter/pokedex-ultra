"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useEffect, ViewTransition } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { DetailLayout } from "@/components/layout/detail-layout";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { useBackNavigation } from "@/hooks/use-back-navigation";
import { isNotFoundError } from "@/lib/pokeapi/errors";
import { InChampions } from "@/features/champions/components/in-champions";
import { movesIndexQuery } from "@/features/pokemon/api/queries";
import { usePokemonDetail } from "@/features/pokemon/hooks/use-pokemon-detail";
import { FORM_KIND_LABELS } from "@/features/pokemon/components/catalog/pokemon-row";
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
import { formatDexNumber, getPokemonTypeColors } from "@/features/pokemon/utils/format";

const DIRECTIONAL = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  default: "none",
};

export function PokemonDetailView({ idParam }: { idParam: string }) {
  const { catalog, entry, pokemon, species, summary } = usePokemonDetail(idParam);
  const [tab, setTab] = useDetailTab();
  const neighbors = useDexNavigation(catalog.data, summary?.speciesId ?? 0, tab);
  const queryClient = useQueryClient();
  const goBack = useBackNavigation();

  // Moves data is static and small: fetch it in the background.
  useEffect(() => {
    const timer = setTimeout(() => void queryClient.prefetchQuery(movesIndexQuery()), 1200);
    return () => clearTimeout(timer);
  }, [queryClient]);

  const displayName = summary?.displayName;
  useEffect(() => {
    if (displayName) document.title = `${displayName} · Pokédex Ultra`;
  }, [displayName]);

  const backButton = (
    <Button
      variant="ghost"
      onClick={goBack}
      className="group h-10 gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
      Back
    </Button>
  );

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
              title="Pokémon not found"
              description={`There's no Pokémon called “${decodeURIComponent(idParam)}”.`}
              action={backButton}
            />
          ) : (
            <ErrorState
              title="Couldn't load this Pokémon"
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
      <ViewTransition key={summary.id} enter={DIRECTIONAL} exit={DIRECTIONAL} default="none">
        <DetailLayout
          colors={getPokemonTypeColors(summary.types)}
          toolbar={
            <>
              {backButton}
              <NeighborLinks {...neighbors} label="Browse Pokédex" />
            </>
          }
          hero={
            <PokemonHero
              id={summary.id}
              name={summary.displayName}
              number={formatDexNumber(summary.speciesId)}
              types={summary.types}
              sprites={summary.sprites}
              subtitle={species.data?.genus ?? "\u00a0"}
              navigation={neighbors}
              badges={
                <>
                  {summary.form ? <HeroChip>{FORM_KIND_LABELS[summary.form.kind]}</HeroChip> : null}
                  {summary.legendary || summary.mythical ? (
                    <HeroChip className="bg-amber-300 text-amber-950">
                      {summary.mythical ? "Mythical" : "Legendary"}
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
          tabsLabel="Pokémon details"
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
      </ViewTransition>
    </>
  );
}
