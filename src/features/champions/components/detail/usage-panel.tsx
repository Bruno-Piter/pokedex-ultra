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
import { MAX_STAT_POINTS } from "@/features/champions/utils/stats";
import { PanelSection } from "@/features/pokemon/components/detail/panel-section";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { getTypeColor } from "@/features/pokemon/utils/format";
import { STAT_ORDER, STAT_SHORT_LABELS } from "@/features/pokemon/utils/stats-calculator";
import { describeNature, FORMAT_NAMES, getNatureName } from "@/features/champions/utils/stats-labels";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useLanguage, useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    neutral: "No stat change",
    moves: "Moves",
    abilities: "Abilities",
    items: "Items",
    points: "Stat points",
    natures: "Natures",
    mates: "Common teammates",
    loading: "Loading usage",
    error: "Couldn't load the ranked data",
    errorHint:
      "It comes live from Pokémon Champions Battle Data. Check your connection and try again.",
    notRanked: (format: string) => `Not ranked in ${format}`,
    notRankedHint: (name: string, format: string) =>
      `${name} is too rare in Ranked ${format} for the game to show its numbers.`,
    tournaments: "Tournaments",
    source: "Where the numbers come from",
    tournamentNote: (count: string, name: string) =>
      `Share of ${count} tournament teams with ${name}.`,
    rankedNote: (format: string) => `Ranked ${format} in the game, updated daily.`,
    notSeen: "Not seen in tournaments",
    notSeenHint: (name: string) =>
      `No tournament team has used ${name} this season. The ranked tabs may have numbers.`,
  },
  pt: {
    neutral: "Não muda atributos",
    moves: "Golpes",
    abilities: "Habilidades",
    items: "Itens",
    points: "Pontos de atributo",
    natures: "Naturezas",
    mates: "Parceiros comuns",
    loading: "Carregando uso",
    error: "Não foi possível carregar os dados das ranqueadas",
    errorHint:
      "Eles vêm ao vivo do Pokémon Champions Battle Data. Confira sua conexão e tente de novo.",
    notRanked: (format) => `Fora do ranking de ${format}`,
    notRankedHint: (name, format) =>
      `${name} é raro demais nas ranqueadas ${format} para o jogo mostrar os números.`,
    tournaments: "Torneios",
    source: "De onde vêm os números",
    tournamentNote: (count, name) => `Parte dos ${count} times de torneio com ${name}.`,
    rankedNote: (format) => `Ranqueadas ${format} do jogo, atualizadas todo dia.`,
    notSeen: "Não apareceu em torneios",
    notSeenHint: (name) =>
      `Nenhum time de torneio usou ${name} nesta temporada. As abas das ranqueadas podem ter números.`,
  },
  ja: {
    neutral: "補正なし",
    moves: "技",
    abilities: "特性",
    items: "持ち物",
    points: "能力ポイント",
    natures: "性格",
    mates: "よく組む仲間",
    loading: "使用率を読み込み中",
    error: "ランクバトルのデータを読み込めませんでした",
    errorHint:
      "このデータはPokémon Champions Battle Dataから直接届きます。接続を確かめて、もう一度試してください。",
    notRanked: (format) => `${format}では順位なし`,
    notRankedHint: (name, format) =>
      `ランクバトルの${format}では${name}が少なすぎて、ゲームに数字が出ません。`,
    tournaments: "大会",
    source: "数字の出どころ",
    tournamentNote: (count, name) => `${name}がいる大会チーム${count}組での割合。`,
    rankedNote: (format) => `ゲーム内のランクバトル（${format}）。毎日更新。`,
    notSeen: "大会では使われていません",
    notSeenHint: (name) =>
      `今シーズン、${name}を使った大会チームはありません。ランクバトルのタブには数字があるかもしれません。`,
  },
});

type Source = "tournaments" | BattleFormat;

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
  const format = useFormat();
  const labels = useText(STAT_SHORT_LABELS);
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
                    {labels[stat]}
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
            {format.share(spread.share)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function UsageGrid({ usage, data }: { usage: UsageData; data: ChampionsData }) {
  const [language] = useLanguage();
  const t = TEXT[language];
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
      label: getNatureName(id, language),
      detail: describeNature(id, language) ?? t.neutral,
    }),
  );
  const mates = (usage.mates ?? []).flatMap(({ id }) => data.byId.get(id) ?? []);

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <div className="space-y-4">
        <PanelSection title={t.moves}>
          <UsageList rows={moves} initial={8} />
        </PanelSection>
        <PanelSection title={t.abilities}>
          <UsageList rows={abilities} />
        </PanelSection>
      </div>
      <div className="space-y-4">
        <PanelSection title={t.items}>
          <UsageList rows={items} />
        </PanelSection>
        {usage.spreads ? (
          <PanelSection title={t.points}>
            <SpreadList spreads={usage.spreads} />
          </PanelSection>
        ) : null}
        <PanelSection title={t.natures}>
          <UsageList rows={natures} initial={4} />
        </PanelSection>
      </div>
      {mates.length > 0 ? (
        <PanelSection title={t.mates} className="xl:col-span-2">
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
  const t = useText(TEXT);
  return (
    <div className="grid gap-4 xl:grid-cols-2" aria-busy aria-label={t.loading}>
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
  const t = useText(TEXT);
  const formatName = useText(FORMAT_NAMES)[format];
  const query = useQuery(rankedUsageQuery(pokemon.species, format));
  if (query.isPending) return <UsageSkeleton />;
  if (query.isError) {
    return (
      <ErrorState
        title={t.error}
        message={t.errorHint}
        onRetry={() => void query.refetch()}
        retrying={query.isFetching}
      />
    );
  }
  if (!query.data) {
    return (
      <EmptyState
        title={t.notRanked(formatName)}
        description={t.notRankedHint(pokemon.name, formatName)}
      />
    );
  }
  return <UsageGrid usage={query.data} data={data} />;
}

/** Most common moves, items, abilities, natures and stat points. */
export function UsagePanel({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const t = useText(TEXT);
  const format = useFormat();
  const formats = useText(FORMAT_NAMES);
  const [source, setSource] = useState<Source>("tournaments");
  const sources: { value: Source; label: string }[] = [
    { value: "tournaments", label: t.tournaments },
    { value: "Doubles", label: formats.Doubles },
    { value: "Singles", label: formats.Singles },
  ];
  const usage = data.usage.get(pokemon.species);

  return (
    <div className="space-y-4">
      <div>
        <Segmented
          label={t.source}
          options={sources}
          value={source}
          onChange={setSource}
        />
        <p className="mt-2 px-1 text-xs text-pretty text-muted-foreground">
          {source === "tournaments"
            ? t.tournamentNote(
                format.number(usage?.count ?? 0),
                data.byId.get(pokemon.species)?.name ?? pokemon.name,
              )
            : t.rankedNote(formats[source])}
        </p>
      </div>
      {source !== "tournaments" ? (
        <RankedUsage key={source} data={data} pokemon={pokemon} format={source} />
      ) : usage ? (
        <UsageGrid usage={usage} data={data} />
      ) : (
        <EmptyState
          title={t.notSeen}
          description={t.notSeenHint(pokemon.name)}
        />
      )}
    </div>
  );
}
