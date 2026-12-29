"use client";

import { motion } from "framer-motion";
import { CircleSlash, Swords, TrendingDown } from "lucide-react";
import { useMemo } from "react";
import { joinTypeNames, TYPE_NAMES } from "@/features/pokemon/utils/type-names";
import type { ChampionsData } from "@/lib/data/champions";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useLanguage, useText } from "@/lib/i18n/use-language";
import { createViewStore } from "@/lib/view-store";
import { ChampionsPage } from "@/features/champions/components/champions-page";
import { DataNav } from "@/features/champions/components/data/data-nav";
import { TypeChart } from "@/features/champions/components/data/type-chart";
import { PokemonTile } from "@/features/champions/components/pokemon-tile";
import { getPerformance } from "@/features/champions/utils/performance";
import { DEFAULT_LIST_FILTERS, filterChampions } from "@/features/champions/utils/pokemon-list";
import { PanelSection } from "@/features/pokemon/components/detail/panel-section";
import { MatchupGroup, TypeDefenses } from "@/features/pokemon/components/detail/type-defenses";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import {
  getTypeColor,
  POKEMON_TYPES,
  type PokemonTypeName,
} from "@/features/pokemon/utils/format";
import { groupTypeCoverage } from "@/features/pokemon/utils/type-effectiveness";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    tabTitle: "Champions Types",
    heading: "Type matchups in Pokémon Champions",
    types: "Types",
    strong: "Strong against",
    noStrong: "Not super effective on any type.",
    weak: "Weak against",
    noWeak: "No type resists it.",
    none: "No effect on",
    best: "The best of the two types against each target.",
    nobody: "No Pokémon in Champions has both types.",
    pick: "Pick one or two types",
    moves: (types: string) => `${types} moves`,
    movesNote: "Damage they deal to each type.",
    pokemon: (types: string) => `${types} Pokémon`,
    pokemonNote: "Damage they take from each type.",
    mostUsed: (types: string) => `Most used ${types} Pokémon`,
    mostUsedNote: "Share of tournament teams this season.",
    chart: "Full type chart",
    chartNote: "Attacking types on the left, defending types on top.",
  },
  pt: {
    tabTitle: "Tipos do Champions",
    heading: "Vantagens de tipo no Pokémon Champions",
    types: "Tipos",
    strong: "Forte contra",
    noStrong: "Não é supereficaz contra nenhum tipo.",
    weak: "Fraco contra",
    noWeak: "Nenhum tipo resiste.",
    none: "Não afeta",
    best: "O melhor dos dois tipos contra cada alvo.",
    nobody: "Nenhum Pokémon do Champions tem os dois tipos.",
    pick: "Escolha um ou dois tipos",
    moves: (types) => `Golpes do tipo ${types}`,
    movesNote: "Dano que causam em cada tipo.",
    pokemon: (types) => `Pokémon do tipo ${types}`,
    pokemonNote: "Dano que sofrem de cada tipo.",
    mostUsed: (types) => `Pokémon do tipo ${types} mais usados`,
    mostUsedNote: "Parte dos times de torneio desta temporada.",
    chart: "Tabela completa de tipos",
    chartNote: "Tipos de ataque à esquerda, tipos de defesa no topo.",
  },
  ja: {
    tabTitle: "チャンピオンズのタイプ相性",
    heading: "ポケモンチャンピオンズのタイプ相性",
    types: "タイプ",
    strong: "効果ばつぐん",
    noStrong: "ばつぐんになるタイプはありません。",
    weak: "いまひとつ",
    noWeak: "いまひとつになるタイプはありません。",
    none: "効果なし",
    best: "2つのタイプのうち、相手によく効くほうの倍率です。",
    nobody: "チャンピオンズには、この2つのタイプを持つポケモンがいません。",
    pick: "タイプを1つか2つ選んでください",
    moves: (types) => `${types}の技`,
    movesNote: "各タイプに与えるダメージ。",
    pokemon: (types) => `${types}のポケモン`,
    pokemonNote: "各タイプから受けるダメージ。",
    mostUsed: (types) => `よく使われる${types}のポケモン`,
    mostUsedNote: "今シーズンの大会チームでの採用率。",
    chart: "タイプ相性表",
    chartNote: "左が攻撃するタイプ、上が受けるタイプです。",
  },
});

const MAX_TYPES = 2;
const SHOWN_POKEMON = 8;

/** Chosen types, kept while the app is open. */
const typesView = createViewStore({ types: ["fire"] as PokemonTypeName[] });

function TypePicker({ value }: { value: readonly PokemonTypeName[] }) {
  const t = useText(TEXT);
  const names = useText(TYPE_NAMES);
  const toggle = (type: PokemonTypeName) => {
    const next = value.includes(type)
      ? value.filter((entry) => entry !== type)
      : [...value, type].slice(-MAX_TYPES);
    if (next.length > 0) typesView.set({ types: next });
  };
  return (
    <div
      role="group"
      aria-label={t.types}
      className="grid grid-cols-6 gap-x-1 gap-y-2.5 lg:grid-cols-9 xl:grid-cols-[repeat(18,minmax(0,1fr))]"
    >
      {POKEMON_TYPES.map((type) => {
        const active = value.includes(type);
        return (
          <motion.button
            key={type}
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={() => toggle(type)}
            aria-pressed={active}
            className="flex flex-col items-center gap-1.5 rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            <span
              className={cn(
                "flex rounded-full transition-[box-shadow,opacity] duration-300",
                !active && "opacity-55",
              )}
              style={{
                boxShadow: active
                  ? `0 0 0 2.5px var(--card), 0 0 0 5px ${getTypeColor(type)}`
                  : undefined,
              }}
            >
              <TypeIcon type={type} className="size-10" />
            </span>
            <span
              className={cn(
                "text-[10px] leading-none tracking-tight sm:text-[11px] sm:tracking-normal",
                active ? "font-bold" : "text-muted-foreground",
              )}
            >
              {names[type]}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

function Attacking({ types }: { types: readonly PokemonTypeName[] }) {
  const t = useText(TEXT);
  const { strong, weak, none } = groupTypeCoverage(types);
  return (
    <div className="space-y-4">
      <MatchupGroup
        icon={<Swords className="size-3.5" />}
        title={t.strong}
        entries={strong}
        empty={t.noStrong}
        tone="text-success"
      />
      <MatchupGroup
        icon={<TrendingDown className="size-3.5" />}
        title={t.weak}
        entries={weak}
        empty={t.noWeak}
        tone="text-destructive"
      />
      {none.length > 0 ? (
        <MatchupGroup
          icon={<CircleSlash className="size-3.5" />}
          title={t.none}
          entries={none}
          empty=""
          tone="text-muted-foreground"
        />
      ) : null}
      {types.length > 1 ? (
        <p className="text-[11px] text-muted-foreground">
          {t.best}
        </p>
      ) : null}
    </div>
  );
}

function BestPokemon({ data, types }: { data: ChampionsData; types: PokemonTypeName[] }) {
  const t = useText(TEXT);
  const format = useFormat();
  const pokemon = useMemo(
    () => filterChampions(data, { ...DEFAULT_LIST_FILTERS, types }).slice(0, SHOWN_POKEMON),
    [data, types],
  );
  if (pokemon.length === 0) {
    return <p className="text-sm text-muted-foreground">{t.nobody}</p>;
  }
  return (
    <ul className="grid grid-cols-4 gap-2 lg:grid-cols-8 lg:gap-3">
      {pokemon.map((entry) => {
        const usage = getPerformance(data, entry)?.usage;
        return (
          <li key={entry.id}>
            <PokemonTile
              pokemon={entry}
              caption={usage ? format.share(usage) : "—"}
              className="h-full"
            />
          </li>
        );
      })}
    </ul>
  );
}

export function TypesView() {
  const { types } = typesView.use();
  const [language] = useLanguage();
  const t = TEXT[language];
  const label = joinTypeNames(types, language);
  return (
    <ChampionsPage
      tabTitle={t.tabTitle}
      toolbar={
        <>
          <h1 className="sr-only">{t.heading}</h1>
          <DataNav />
        </>
      }
    >
      {(data) => (
        <div className="space-y-4">
          <PanelSection title={t.pick}>
            <TypePicker value={types} />
          </PanelSection>
          <div className="grid gap-4 lg:grid-cols-2">
            <PanelSection title={t.moves(label)} description={t.movesNote}>
              <Attacking key={label} types={types} />
            </PanelSection>
            <PanelSection title={t.pokemon(label)} description={t.pokemonNote}>
              <TypeDefenses key={label} types={types} />
            </PanelSection>
          </div>
          <PanelSection
            title={t.mostUsed(label)}
            description={t.mostUsedNote}
          >
            <BestPokemon data={data} types={types} />
          </PanelSection>
          <PanelSection
            title={t.chart}
            description={t.chartNote}
          >
            <TypeChart highlight={types} />
          </PanelSection>
        </div>
      )}
    </ChampionsPage>
  );
}
