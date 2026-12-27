"use client";

import { ArrowLeft, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useMemo, ViewTransition } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { DetailLayout } from "@/components/layout/detail-layout";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { useBackNavigation } from "@/hooks/use-back-navigation";
import {
  findChampionsPokemon,
  type ChampionsData,
  type ChampionsPokemon,
} from "@/lib/data/champions";
import { ChampionsCredits } from "@/features/champions/components/champions-page";
import { BuildsPanel } from "@/features/champions/components/detail/builds-panel";
import {
  CHAMPIONS_TABS,
  useChampionsTab,
  type ChampionsTab,
} from "@/features/champions/components/detail/detail-tabs";
import { FormSwitch } from "@/features/champions/components/detail/form-switch";
import { MovesPanel } from "@/features/champions/components/detail/moves-panel";
import { OverviewPanel } from "@/features/champions/components/detail/overview-panel";
import { PerformanceFacts } from "@/features/champions/components/detail/performance-facts";
import { TeamsPanel } from "@/features/champions/components/detail/teams-panel";
import { UsagePanel } from "@/features/champions/components/detail/usage-panel";
import { EntrySheet } from "@/features/champions/components/entry-sheet";
import { useChampions } from "@/features/champions/hooks/use-champions";
import { DEFAULT_LIST_FILTERS, filterChampions } from "@/features/champions/utils/pokemon-list";
import { DetailSkeleton } from "@/features/pokemon/components/detail/detail-skeleton";
import {
  NeighborLinks,
  useNeighborNavigation,
} from "@/features/pokemon/components/detail/neighbor-links";
import { HeroChip, PokemonHero } from "@/features/pokemon/components/pokemon-hero";
import { formatDexNumber, getPokemonTypeColors } from "@/features/pokemon/utils/format";

const DIRECTIONAL = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  default: "none",
};

/** Previous and next by usage, among regular Pokémon or among megas. */
function useUsageNeighbors(
  data: ChampionsData,
  pokemon: ChampionsPokemon,
  tab: ChampionsTab,
) {
  const forms = pokemon.kind === "mega" ? "megas" : "pokemon";
  const ranking = useMemo(
    () => filterChampions(data, { ...DEFAULT_LIST_FILTERS, forms }),
    [data, forms],
  );
  const listed = forms === "megas" ? pokemon.id : pokemon.species;
  const index = ranking.findIndex(({ id }) => id === listed);

  const at = (position: number) => {
    const neighbor = index >= 0 ? ranking[position] : undefined;
    return neighbor
      ? {
          href: `/champions/pokemon/${neighbor.slug}${tab === "overview" ? "" : `?tab=${tab}`}`,
          id: neighbor.pokemonId,
          name: neighbor.name,
          num: neighbor.num,
          sprites: neighbor.sprites,
        }
      : null;
  };
  return useNeighborNavigation(at(index - 1), at(index + 1));
}

function describePokemon(data: ChampionsData, pokemon: ChampionsPokemon): string {
  if (pokemon.stone) return `Holding ${data.items.get(pokemon.stone)?.name ?? "its Mega Stone"}`;
  const usage = data.usage.get(pokemon.species);
  if (!usage) return "Not seen in tournaments yet";
  return usage.rank === 1 ? "The most used Pokémon" : `#${usage.rank} most used`;
}

/** Usage moved at least this much during the season. */
const NOTABLE_TREND = 0.01;

function TrendChip({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const trend = data.usage.get(pokemon.species)?.trend ?? 0;
  if (pokemon.kind === "mega" || Math.abs(trend) < NOTABLE_TREND) return null;
  const rising = trend > 0;
  const Icon = rising ? TrendingUp : TrendingDown;
  return (
    <HeroChip className={rising ? "bg-emerald-300 text-emerald-950" : "bg-black/50"}>
      <Icon className="size-3.5" />
      <span title={`${rising ? "Up" : "Down"} ${Math.abs(trend * 100).toFixed(1)} points this season`}>
        {rising ? "Rising" : "Falling"}
      </span>
    </HeroChip>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className="group h-10 gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
      Back
    </Button>
  );
}

function Detail({
  data,
  pokemon,
  onBack,
}: {
  data: ChampionsData;
  pokemon: ChampionsPokemon;
  onBack: () => void;
}) {
  const [tab, setTab] = useChampionsTab();
  const neighbors = useUsageNeighbors(data, pokemon, tab);

  useEffect(() => {
    document.title = `${pokemon.name} in Champions · Pokédex Ultra`;
  }, [pokemon.name]);

  return (
    <>
      <Header page={{ title: pokemon.name, onBack }} />
      <ViewTransition key={pokemon.species} enter={DIRECTIONAL} exit={DIRECTIONAL} default="none">
        <DetailLayout
          colors={getPokemonTypeColors(pokemon.types)}
          toolbar={
            <>
              <BackButton onClick={onBack} />
              <NeighborLinks {...neighbors} label="Browse by usage" />
            </>
          }
          hero={
            <PokemonHero
              id={pokemon.pokemonId}
              name={pokemon.name}
              number={formatDexNumber(pokemon.num)}
              types={pokemon.types}
              sprites={pokemon.sprites}
              subtitle={describePokemon(data, pokemon)}
              navigation={neighbors}
              badges={<TrendChip data={data} pokemon={pokemon} />}
            >
              <FormSwitch data={data} pokemon={pokemon} tab={tab} />
            </PokemonHero>
          }
          intro={<PerformanceFacts data={data} pokemon={pokemon} />}
          tabs={CHAMPIONS_TABS}
          tab={tab}
          onTabChange={setTab}
          tabsLabel="Champions details"
        >
          {tab === "overview" ? <OverviewPanel data={data} pokemon={pokemon} /> : null}
          {tab === "builds" ? <BuildsPanel data={data} pokemon={pokemon} /> : null}
          {tab === "usage" ? <UsagePanel data={data} pokemon={pokemon} /> : null}
          {tab === "moves" ? <MovesPanel data={data} pokemon={pokemon} /> : null}
          {tab === "teams" ? <TeamsPanel data={data} pokemon={pokemon} /> : null}
          <ChampionsCredits data={data} />
        </DetailLayout>
      </ViewTransition>
      <EntrySheet data={data} />
    </>
  );
}

export function ChampionsDetailView({ slug }: { slug: string }) {
  const { data, isError, isFetching, refetch } = useChampions();
  const onBack = useBackNavigation("/champions/pokemon");
  const pokemon = data ? findChampionsPokemon(data, decodeURIComponent(slug)) : undefined;

  if (data && pokemon) {
    return <Detail key={pokemon.id} data={data} pokemon={pokemon} onBack={onBack} />;
  }
  if (!data && !isError) {
    return (
      <>
        <Header page={{ title: "", onBack }} />
        <DetailSkeleton tabs={CHAMPIONS_TABS.length} />
      </>
    );
  }
  return (
    <>
      <Header />
      <main className="mx-auto max-w-xl px-safe pt-10 pb-dock">
        {data ? (
          <EmptyState
            title="Not in Pokémon Champions"
            description={`There's no “${decodeURIComponent(slug)}” in ${data.regulation.name}.`}
            action={<BackButton onClick={onBack} />}
          />
        ) : (
          <ErrorState
            title="Couldn't load the Champions data"
            onRetry={() => void refetch()}
            retrying={isFetching}
          />
        )}
      </main>
    </>
  );
}
