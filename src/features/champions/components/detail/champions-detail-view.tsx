"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { Suspense, useMemo } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { BackButton } from "@/components/layout/back-button";
import { DetailLayout } from "@/components/layout/detail-layout";
import { Header } from "@/components/layout/header";
import { PageTransition } from "@/components/layout/page-transition";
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
import { DetailHeaderFallback } from "@/features/pokemon/components/detail/detail-header-fallback";
import { DetailSkeleton } from "@/features/pokemon/components/detail/detail-skeleton";
import {
  NeighborLinks,
  useNeighborNavigation,
} from "@/features/pokemon/components/detail/neighbor-links";
import { HeroChip, PokemonHero } from "@/features/pokemon/components/pokemon-hero";
import { getPokemonTypeColors } from "@/features/pokemon/utils/format";
import { defineText, type Language } from "@/lib/i18n/language";
import { useFormat, useLanguage, usePageTitle, useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    tabTitle: (name: string) => `${name} in Champions`,
    holding: (stone: string) => `Holding ${stone}`,
    notSeen: "Not seen in tournaments yet",
    mostUsed: "The most used Pokémon",
    rank: (rank: number) => `#${rank} most used`,
    up: (points: string) => `Up ${points} points this season`,
    down: (points: string) => `Down ${points} points this season`,
    rising: "Rising",
    falling: "Falling",
    browse: "Browse by usage",
    details: "Champions details",
    missing: "Not in Pokémon Champions",
    missingHint: (name: string, regulation: string) => `There's no “${name}” in ${regulation}.`,
    error: "Couldn't load the Champions data",
  },
  pt: {
    tabTitle: (name) => `${name} no Champions`,
    holding: (stone) => `Segurando ${stone}`,
    notSeen: "Ainda não apareceu em torneios",
    mostUsed: "O Pokémon mais usado",
    rank: (rank) => `${rank}º mais usado`,
    up: (points) => `Subiu ${points} pontos nesta temporada`,
    down: (points) => `Caiu ${points} pontos nesta temporada`,
    rising: "Em alta",
    falling: "Em queda",
    browse: "Navegar por uso",
    details: "Detalhes no Champions",
    missing: "Fora do Pokémon Champions",
    missingHint: (name, regulation) => `Não existe “${name}” em ${regulation}.`,
    error: "Não foi possível carregar os dados do Champions",
  },
  ja: {
    tabTitle: (name) => `${name}（チャンピオンズ）`,
    holding: (stone) => `${stone}を持たせる`,
    notSeen: "大会ではまだ使われていません",
    mostUsed: "使用率1位のポケモン",
    rank: (rank) => `使用率${rank}位`,
    up: (points) => `今シーズン${points}ポイント上昇`,
    down: (points) => `今シーズン${points}ポイント下降`,
    rising: "上昇中",
    falling: "下降中",
    browse: "使用率順に見る",
    details: "チャンピオンズの詳細",
    missing: "ポケモンチャンピオンズにはいません",
    missingHint: (name, regulation) => `${regulation}に「${name}」はいません。`,
    error: "チャンピオンズのデータを読み込めませんでした",
  },
});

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

function describePokemon(
  data: ChampionsData,
  pokemon: ChampionsPokemon,
  language: Language,
): string {
  const t = TEXT[language];
  if (pokemon.stone) return t.holding(data.items.get(pokemon.stone)?.name ?? "Mega Stone");
  const usage = data.usage.get(pokemon.species);
  if (!usage) return t.notSeen;
  return usage.rank === 1 ? t.mostUsed : t.rank(usage.rank);
}

/** Usage moved at least this much during the season. */
const NOTABLE_TREND = 0.01;

function TrendChip({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const t = useText(TEXT);
  const format = useFormat();
  const trend = data.usage.get(pokemon.species)?.trend ?? 0;
  if (pokemon.kind === "mega" || Math.abs(trend) < NOTABLE_TREND) return null;
  const rising = trend > 0;
  const Icon = rising ? TrendingUp : TrendingDown;
  const points = format.decimal(Math.abs(trend * 100));
  return (
    <HeroChip className={rising ? "bg-emerald-300 text-emerald-950" : "bg-black/50"}>
      <Icon className="size-3.5" />
      <span title={rising ? t.up(points) : t.down(points)}>{rising ? t.rising : t.falling}</span>
    </HeroChip>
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
  const [language] = useLanguage();
  const t = TEXT[language];
  const [tab, setTab] = useChampionsTab();
  const neighbors = useUsageNeighbors(data, pokemon, tab);

  usePageTitle(t.tabTitle(pokemon.name));

  return (
    <>
      <Header page={{ title: pokemon.name, onBack }} />
      <PageTransition key={pokemon.species}>
        <DetailLayout
          colors={getPokemonTypeColors(pokemon.types)}
          toolbar={
            <>
              <BackButton onClick={onBack} />
              <NeighborLinks {...neighbors} label={t.browse} />
            </>
          }
          hero={
            <PokemonHero
              id={pokemon.pokemonId}
              name={pokemon.name}
              species={pokemon.num}
              types={pokemon.types}
              sprites={pokemon.sprites}
              subtitle={describePokemon(data, pokemon, language)}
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
          tabsLabel={t.details}
        >
          {tab === "overview" ? <OverviewPanel data={data} pokemon={pokemon} /> : null}
          {tab === "builds" ? <BuildsPanel data={data} pokemon={pokemon} /> : null}
          {tab === "usage" ? <UsagePanel data={data} pokemon={pokemon} /> : null}
          {tab === "moves" ? <MovesPanel data={data} pokemon={pokemon} /> : null}
          {tab === "teams" ? <TeamsPanel data={data} pokemon={pokemon} /> : null}
          <ChampionsCredits data={data} />
        </DetailLayout>
      </PageTransition>
      <EntrySheet data={data} />
    </>
  );
}

function ChampionsDetail({ slug }: { slug: string }) {
  const t = useText(TEXT);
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
            title={t.missing}
            description={t.missingHint(decodeURIComponent(slug), data.regulation.name)}
            action={<BackButton onClick={onBack} />}
          />
        ) : (
          <ErrorState
            title={t.error}
            onRetry={() => void refetch()}
            retrying={isFetching}
          />
        )}
      </main>
    </>
  );
}

/**
 * The skeleton is only for pages opened directly. The boundary lives in here, and
 * the route has no loading.tsx, so that a page opened from a list replaces it when
 * ready: with a skeleton in between, the screen flashes.
 */
export function ChampionsDetailView({ slug }: { slug: string }) {
  return (
    <Suspense
      fallback={
        <>
          <DetailHeaderFallback backHref="/champions/pokemon" />
          <DetailSkeleton tabs={CHAMPIONS_TABS.length} />
        </>
      }
    >
      <ChampionsDetail slug={slug} />
    </Suspense>
  );
}
