"use client";

import { useQuery } from "@tanstack/react-query";
import { Suspense, useMemo } from "react";
import { ErrorState } from "@/components/feedback/error-state";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { useUrlChoice } from "@/hooks/use-url-choice";
import type { ChampionsData } from "@/lib/data/champions";
import { ladderQuery } from "@/features/champions/api/queries";
import { ChampionsPage, SectionTitle } from "@/features/champions/components/champions-page";
import { PokemonTile } from "@/features/champions/components/pokemon-tile";
import { tierColor } from "@/features/champions/components/tier-badge";
import { TierRow } from "@/features/champions/components/tiers/tier-row";
import { getHiddenGems, groupByTier } from "@/features/champions/utils/tiers";
import { FORMAT_NAMES } from "@/features/champions/utils/stats-labels";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    tabTitle: "Champions Tier List",
    title: "Tier List",
    top: "Top",
    format: "Format",
    descriptions: {
      doubles: "Tournament win rate of the Pokémon on at least 6% of teams.",
      megas: "Tournament win rate of the Mega Evolutions on at least 1% of teams.",
      singles: "Most used in Ranked Singles, in order. The game doesn't share win rates.",
    },
    count: (count: number) => `${count} Pokémon`,
    gems: "Rare but winning",
    gemsNote: "On fewer than 6% of teams, with the best results of the rest.",
    loading: "Loading tiers",
    error: "Couldn't load the Singles ranking",
    errorHint:
      "It comes live from Pokémon Champions Battle Data. Check your connection and try again.",
  },
  pt: {
    tabTitle: "Tier List do Champions",
    title: "Tier List",
    top: "Top",
    format: "Formato",
    descriptions: {
      doubles: "Vitórias em torneios dos Pokémon presentes em pelo menos 6% dos times.",
      megas: "Vitórias em torneios das Megaevoluções presentes em pelo menos 1% dos times.",
      singles: "Os mais usados nas ranqueadas Singles, em ordem. O jogo não divulga as vitórias.",
    },
    count: (count) => `${count} Pokémon`,
    gems: "Raros, mas vencem",
    gemsNote: "Em menos de 6% dos times, com os melhores resultados entre os demais.",
    loading: "Carregando tiers",
    error: "Não foi possível carregar o ranking de Singles",
    errorHint:
      "Ele vem ao vivo do Pokémon Champions Battle Data. Confira sua conexão e tente de novo.",
  },
  ja: {
    tabTitle: "チャンピオンズのティア表",
    title: "ティア表",
    top: "トップ",
    format: "形式",
    descriptions: {
      doubles: "6%以上のチームが使うポケモンの、大会での勝率。",
      megas: "1%以上のチームが使うメガシンカの、大会での勝率。",
      singles: "ランクバトル（シングル）の使用率順。ゲームは勝率を公開していません。",
    },
    count: (count) => `${count}匹`,
    gems: "少数でも勝つポケモン",
    gemsNote: "使うチームは6%未満でも、その中で特に成績のいいポケモン。",
    loading: "ティアを読み込み中",
    error: "シングルの順位を読み込めませんでした",
    errorHint:
      "このデータはPokémon Champions Battle Dataから直接届きます。接続を確かめて、もう一度試してください。",
  },
});

type Format = "doubles" | "megas" | "singles";

const FORMATS: Format[] = ["doubles", "megas", "singles"];

/** Ladder positions grouped like tiers. */
const LADDER_GROUPS = [
  { from: 1, to: 10, tier: "S" },
  { from: 11, to: 30, tier: "A" },
  { from: 31, to: 60, tier: "B" },
  { from: 61, to: 100, tier: "C" },
] as const;

function TiersSkeleton() {
  const t = useText(TEXT);
  return (
    <div className="space-y-3" aria-busy aria-label={t.loading}>
      {[14, 14, 24, 32].map((height, index) => (
        <Skeleton
          key={index}
          className="rounded-3xl"
          style={{ height: `${height}rem`, opacity: 1 - index * 0.2 }}
        />
      ))}
    </div>
  );
}

function WinRateTiers({ data, forms }: { data: ChampionsData; forms: "pokemon" | "megas" }) {
  const t = useText(TEXT);
  const format = useFormat();
  const groups = useMemo(() => groupByTier(data, forms), [data, forms]);
  const gems = useMemo(() => (forms === "pokemon" ? getHiddenGems(data) : []), [data, forms]);
  return (
    <div className="space-y-3">
      {groups.map(({ tier, entries }) => (
        <TierRow
          key={tier}
          label={tier}
          caption={t.count(entries.length)}
          color={tierColor(tier)}
        >
          {entries.map(({ pokemon, winRate }) => (
            <li key={pokemon.id}>
              <PokemonTile pokemon={pokemon} caption={format.winRate(winRate)} className="h-full" />
            </li>
          ))}
        </TierRow>
      ))}
      {gems.length > 0 ? (
        <section className="pt-5">
          <SectionTitle>{t.gems}</SectionTitle>
          <p className="-mt-2 mb-3 text-sm text-muted-foreground">
            {t.gemsNote}
          </p>
          <ul className="grid grid-cols-4 gap-2 lg:grid-cols-8 lg:gap-3">
            {gems.map(({ pokemon, winRate }) => (
              <li key={pokemon.id}>
                <PokemonTile pokemon={pokemon} caption={format.winRate(winRate)} className="h-full" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function SinglesLadder({ data }: { data: ChampionsData }) {
  const t = useText(TEXT);
  const ladder = useQuery(ladderQuery("Singles"));
  if (ladder.isPending) return <TiersSkeleton />;
  if (ladder.isError) {
    return (
      <ErrorState
        title={t.error}
        message={t.errorHint}
        onRetry={() => void ladder.refetch()}
        retrying={ladder.isFetching}
      />
    );
  }
  const entries = ladder.data.flatMap(({ id, position }) => {
    const pokemon = data.byId.get(id);
    return pokemon ? [{ pokemon, position }] : [];
  });
  return (
    <div className="space-y-3">
      {LADDER_GROUPS.map(({ from, to, tier }) => (
        <TierRow
          key={tier}
          label={
            <>
              <span className="block pb-1 text-[11px] font-bold sm:text-sm">{t.top}</span>
              <span className={to < 100 ? "text-[1.6rem] sm:text-4xl" : "text-lg sm:text-3xl"}>
                {to}
              </span>
            </>
          }
          color={tierColor(tier)}
        >
          {entries
            .filter(({ position }) => position >= from && position <= to)
            .map(({ pokemon, position }) => (
              <li key={pokemon.id}>
                <PokemonTile pokemon={pokemon} caption={`#${position}`} className="h-full" />
              </li>
            ))}
        </TierRow>
      ))}
    </div>
  );
}

function TierList() {
  const t = useText(TEXT);
  const formats = useText(FORMAT_NAMES);
  const [format, setFormat] = useUrlChoice<Format>("format", FORMATS, "doubles");
  return (
    <ChampionsPage
      tabTitle={t.tabTitle}
      title={t.title}
      description={() => t.descriptions[format]}
      toolbar={
        <Segmented
          label={t.format}
          options={[
            { value: "doubles", label: formats.Doubles },
            { value: "megas", label: formats.megas },
            { value: "singles", label: formats.Singles },
          ]}
          value={format}
          onChange={setFormat}
          className="mb-4 lg:max-w-md"
        />
      }
      skeleton={<TiersSkeleton />}
    >
      {(data) => (
        <div key={format} className="animate-fade-up">
          {format === "singles" ? (
            <SinglesLadder data={data} />
          ) : (
            <WinRateTiers data={data} forms={format === "megas" ? "megas" : "pokemon"} />
          )}
        </div>
      )}
    </ChampionsPage>
  );
}

/** The boundary is in here, not in the page, so that the previous screen stays until this one has loaded. */
export function TierListView() {
  return (
    <Suspense>
      <TierList />
    </Suspense>
  );
}
