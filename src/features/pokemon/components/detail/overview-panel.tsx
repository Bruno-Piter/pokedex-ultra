"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { useGameText, useOwnEntry } from "@/features/pokemon/hooks/use-game-text";
import type { AbilityInfo } from "@/lib/data/catalog";
import { ErrorState } from "@/components/feedback/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { SpeciesDetail } from "@/features/pokemon/api/pokemon.api";
import type { PokemonSummary } from "@/features/pokemon/hooks/use-pokemon-detail";
import { PanelSection } from "@/features/pokemon/components/detail/panel-section";
import { TypeDefenses } from "@/features/pokemon/components/detail/type-defenses";
import {
  getCatchChance,
  getFemaleRatio,
  getGenerationLabel,
  titleCase,
} from "@/features/pokemon/utils/format";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useLanguage, useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    genderless: "Genderless",
    gender: "Gender ratio",
    catchRate: "Catch rate",
    withBall: (chance: string) => `~${chance}% with a Poké Ball`,
    friendship: "Base friendship",
    eggGroups: "Egg groups",
    eggGroupNames: { "no-eggs": "Undiscovered" } as Record<string, string>,
    steps: (steps: string) => `~${steps} steps to hatch`,
    growthRate: "Growth rate",
    origin: "Origin",
    unknownHabitat: "Unknown habitat",
    /** Growth rates, habitats and colors that don't read well as they come. */
    names: {} as Record<string, string>,
    entry: "Pokédex entry",
    noEntry: "No Pokédex entry available.",
    entryError: "Couldn't load the Pokédex entry",
    abilities: "Abilities",
    hidden: "Hidden",
    noDescription: "No description available.",
    loading: "Loading…",
    profile: "Profile",
    profileError: "Couldn't load profile data",
    defenses: "Type defenses",
    defensesHint: (name: string) => `How effective each type is against ${name}.`,
  },
  pt: {
    genderless: "Sem gênero",
    gender: "Proporção de gênero",
    catchRate: "Taxa de captura",
    withBall: (chance) => `~${chance}% com uma Poké Ball`,
    friendship: "Amizade inicial",
    eggGroups: "Grupos de ovos",
    eggGroupNames: {
      monster: "Monstro",
      water1: "Água 1",
      water2: "Água 2",
      water3: "Água 3",
      bug: "Inseto",
      flying: "Voador",
      ground: "Campo",
      fairy: "Fada",
      plant: "Planta",
      humanshape: "Humanoide",
      mineral: "Mineral",
      indeterminate: "Amorfo",
      ditto: "Ditto",
      dragon: "Dragão",
      "no-eggs": "Desconhecido",
    },
    steps: (steps) => `~${steps} passos para chocar`,
    growthRate: "Ritmo de crescimento",
    origin: "Origem",
    unknownHabitat: "Habitat desconhecido",
    names: {
      slow: "Lento",
      medium: "Médio",
      fast: "Rápido",
      "medium-slow": "Médio-lento",
      "slow-then-very-fast": "Lento, depois muito rápido",
      "fast-then-very-slow": "Rápido, depois muito lento",
      cave: "Caverna",
      forest: "Floresta",
      grassland: "Campo",
      mountain: "Montanha",
      rare: "Raro",
      "rough-terrain": "Terreno acidentado",
      sea: "Mar",
      urban: "Cidade",
      "waters-edge": "Beira d'água",
      black: "Preto",
      blue: "Azul",
      brown: "Marrom",
      gray: "Cinza",
      green: "Verde",
      pink: "Rosa",
      purple: "Roxo",
      red: "Vermelho",
      white: "Branco",
      yellow: "Amarelo",
    },
    entry: "Descrição da Pokédex",
    noEntry: "Nenhuma descrição disponível.",
    entryError: "Não foi possível carregar a descrição",
    abilities: "Habilidades",
    hidden: "Oculta",
    noDescription: "Sem descrição disponível.",
    loading: "Carregando…",
    profile: "Perfil",
    profileError: "Não foi possível carregar o perfil",
    defenses: "Defesa por tipo",
    defensesHint: (name) => `Quanto cada tipo afeta ${name}.`,
  },
  ja: {
    genderless: "性別不明",
    gender: "性別の比率",
    catchRate: "捕まえやすさ",
    withBall: (chance) => `モンスターボールで約${chance}%`,
    friendship: "はじめのなつき度",
    eggGroups: "タマゴグループ",
    eggGroupNames: {
      monster: "怪獣",
      water1: "水中1",
      water2: "水中2",
      water3: "水中3",
      bug: "虫",
      flying: "飛行",
      ground: "陸上",
      fairy: "妖精",
      plant: "植物",
      humanshape: "人型",
      mineral: "鉱物",
      indeterminate: "不定形",
      ditto: "メタモン",
      dragon: "ドラゴン",
      "no-eggs": "タマゴ未発見",
    },
    steps: (steps) => `約${steps}歩でかえる`,
    growthRate: "育つ早さ",
    origin: "初登場",
    unknownHabitat: "生息地は不明",
    names: {
      slow: "遅い",
      medium: "ふつう",
      fast: "早い",
      "medium-slow": "やや遅い",
      "slow-then-very-fast": "最初は遅く、後でとても早い",
      "fast-then-very-slow": "最初は早く、後でとても遅い",
      cave: "洞窟",
      forest: "森",
      grassland: "草原",
      mountain: "山",
      rare: "珍しい",
      "rough-terrain": "荒れ地",
      sea: "海",
      urban: "町",
      "waters-edge": "水辺",
      black: "黒",
      blue: "青",
      brown: "茶",
      gray: "灰色",
      green: "緑",
      pink: "ピンク",
      purple: "紫",
      red: "赤",
      white: "白",
      yellow: "黄",
    },
    entry: "図鑑の説明",
    noEntry: "説明はありません。",
    entryError: "説明を読み込めませんでした",
    abilities: "特性",
    hidden: "隠れ特性",
    noDescription: "説明はありません。",
    loading: "読み込み中…",
    profile: "プロフィール",
    profileError: "プロフィールを読み込めませんでした",
    defenses: "タイプ相性",
    defensesHint: (name) => `各タイプの技が${name}にどれだけ効くか。`,
  },
});

function GenderBar({ genderRate }: { genderRate: number }) {
  const t = useText(TEXT);
  const { compact } = useFormat();
  const female = getFemaleRatio(genderRate);
  if (female === null) {
    return <p className="text-sm font-semibold">{t.genderless}</p>;
  }
  const male = 100 - female;
  return (
    <div className="space-y-1.5">
      <div className="flex h-2.5 overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full bg-sky-400"
          initial={{ width: 0 }}
          animate={{ width: `${male}%` }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.div
          className="h-full bg-pink-400"
          initial={{ width: 0 }}
          animate={{ width: `${female}%` }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <div className="flex justify-between text-xs font-semibold tabular-nums">
        <span className="text-sky-700 dark:text-sky-300">♂ {compact(male)}%</span>
        <span className="text-pink-700 dark:text-pink-300">♀ {compact(female)}%</span>
      </div>
    </div>
  );
}

function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-semibold tabular-nums">{label}</p>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-primary to-brand"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, (value / max) * 100)}%` }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}

function InfoTile({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-muted/60 px-3.5 py-3">
      <p className="mb-1.5 text-xs font-medium text-muted-foreground">
        {label}
      </p>
      {children}
    </div>
  );
}

function ProfileGrid({ species }: { species: SpeciesDetail }) {
  const [language] = useLanguage();
  const t = TEXT[language];
  const { decimal, number } = useFormat();
  const nameOf = (slug: string) => t.names[slug] ?? titleCase(slug);
  const catchChance = getCatchChance(species.captureRate);
  const hatchSteps =
    species.hatchCounter != null ? (species.hatchCounter + 1) * 255 : null;

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      <InfoTile label={t.gender}>
        <GenderBar genderRate={species.genderRate} />
      </InfoTile>
      <InfoTile label={t.catchRate}>
        <Meter
          value={species.captureRate}
          max={255}
          label={`${species.captureRate} · ${t.withBall(decimal(catchChance))}`}
        />
      </InfoTile>
      <InfoTile label={t.friendship}>
        {species.baseHappiness != null ? (
          <Meter value={species.baseHappiness} max={255} label={String(species.baseHappiness)} />
        ) : (
          <p className="text-sm font-semibold">—</p>
        )}
      </InfoTile>
      <InfoTile label={t.eggGroups}>
        <p className="text-sm font-semibold">
          {species.eggGroups.length
            ? species.eggGroups.map((group) => t.eggGroupNames[group] ?? titleCase(group)).join(" · ")
            : "—"}
        </p>
        {hatchSteps ? (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t.steps(number(hatchSteps))}
          </p>
        ) : null}
      </InfoTile>
      <InfoTile label={t.growthRate}>
        <p className="text-sm font-semibold">
          {species.growthRate ? nameOf(species.growthRate) : "—"}
        </p>
      </InfoTile>
      <InfoTile label={t.origin}>
        <p className="text-sm font-semibold">{getGenerationLabel(species.generation, language)}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {[species.habitat && nameOf(species.habitat), species.color && nameOf(species.color)]
            .filter(Boolean)
            .join(" · ") || t.unknownHabitat}
        </p>
      </InfoTile>
    </div>
  );
}

type OverviewPanelProps = {
  summary: PokemonSummary;
  species: UseQueryResult<SpeciesDetail>;
  abilities: ReadonlyMap<string, AbilityInfo> | undefined;
};

export function OverviewPanel({ summary, species, abilities }: OverviewPanelProps) {
  const t = useText(TEXT);
  const translate = useGameText();
  const own = useOwnEntry(summary.speciesId);
  return (
    <div className="space-y-4">
      <PanelSection title={t.entry}>
        {own || species.data ? (
          <div className="flex gap-3">
            <Quote className="mt-1 size-5 shrink-0 fill-primary/25 text-primary" />
            <p className="text-base leading-relaxed text-pretty">
              {own?.text ?? species.data?.flavorText ?? t.noEntry}
            </p>
          </div>
        ) : species.isError ? (
          <ErrorState
            compact
            title={t.entryError}
            onRetry={() => void species.refetch()}
            retrying={species.isFetching}
          />
        ) : (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        )}
      </PanelSection>

      <PanelSection title={t.abilities}>
        <ul className="grid gap-2.5">
          {summary.abilities.map((ability, index) => {
            const info = abilities?.get(ability.name);
            return (
              <motion.li
                key={ability.name}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.06 }}
                className="rounded-2xl bg-muted/60 px-4 py-3"
              >
                <p className="flex items-center gap-2 font-heading font-bold">
                  {info?.name ?? titleCase(ability.name)}
                  {ability.hidden ? (
                    <span className="rounded-full bg-primary px-2 py-0.5 font-sans text-[10px] font-bold text-primary-foreground">
                      {t.hidden}
                    </span>
                  ) : null}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {translate(info?.effect) ?? (abilities ? t.noDescription : t.loading)}
                </p>
              </motion.li>
            );
          })}
        </ul>
      </PanelSection>

      <PanelSection title={t.profile}>
        {species.data ? (
          <ProfileGrid species={species.data} />
        ) : species.isError ? (
          <ErrorState
            compact
            title={t.profileError}
            onRetry={() => void species.refetch()}
            retrying={species.isFetching}
          />
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-20 rounded-2xl" />
            ))}
          </div>
        )}
      </PanelSection>

      <PanelSection title={t.defenses} description={t.defensesHint(summary.displayName)}>
        <TypeDefenses types={summary.types} />
      </PanelSection>
    </div>
  );
}
