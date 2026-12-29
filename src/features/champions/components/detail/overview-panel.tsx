"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { PokeballMark } from "@/components/brand/pokeball";
import { useGameText } from "@/features/pokemon/hooks/use-game-text";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { BuildCard } from "@/features/champions/components/build-card";
import { CountersSection } from "@/features/champions/components/detail/counters-section";
import { LevelStats } from "@/features/champions/components/detail/level-stats";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { getBuilds } from "@/features/champions/utils/form-builds";
import { MAX_STAT_POINTS, TOTAL_STAT_POINTS } from "@/features/champions/utils/stats";
import { PanelSection } from "@/features/pokemon/components/detail/panel-section";
import { TypeDefenses } from "@/features/pokemon/components/detail/type-defenses";
import { StatBars } from "@/features/pokemon/components/stat-bars";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    build: "Most popular build",
    baseStats: "Base stats",
    battleStats: "Stats in battle",
    battleStatsNote: (each: number, total: number) =>
      `Everyone fights at level 50. Each stat takes up to ${each} stat points, ${total} in total.`,
    abilities: (count: number) => (count > 1 ? "Abilities" : "Ability"),
    matchups: "Type matchups",
    pokedex: "Open in the Pokédex",
    pokedexNote: "Evolutions, profile and moves from every game",
  },
  pt: {
    build: "Build mais popular",
    baseStats: "Atributos base",
    battleStats: "Atributos em batalha",
    battleStatsNote: (each, total) =>
      `Todos lutam no nível 50. Cada atributo recebe até ${each} pontos, ${total} no total.`,
    abilities: (count) => (count > 1 ? "Habilidades" : "Habilidade"),
    matchups: "Vantagens de tipo",
    pokedex: "Abrir na Pokédex",
    pokedexNote: "Evoluções, perfil e golpes de todos os jogos",
  },
  ja: {
    build: "一番人気の型",
    baseStats: "種族値",
    battleStats: "対戦での能力値",
    battleStatsNote: (each, total) =>
      `対戦では全員レベル50です。能力ポイントは1つの能力に${each}まで、合計${total}まで振れます。`,
    abilities: () => "特性",
    matchups: "タイプ相性",
    pokedex: "図鑑で開く",
    pokedexNote: "進化、プロフィール、全作品の技",
  },
});

type PanelProps = { data: ChampionsData; pokemon: ChampionsPokemon };

function Abilities({ data, pokemon }: PanelProps) {
  const format = useFormat();
  const translate = useGameText();
  // Usage counts the ability a Pokémon enters with, so megas have none.
  const usage = pokemon.kind === "mega" ? undefined : data.usage.get(pokemon.species);
  const shares = new Map(usage?.abilities.map(({ id, share }) => [id, share]));
  const abilities = pokemon.abilities
    .flatMap((id) => data.abilities.get(id) ?? [])
    .sort((a, b) => (shares.get(b.id) ?? 0) - (shares.get(a.id) ?? 0));

  return (
    <ul className="space-y-2">
      {abilities.map((ability) => {
        const share = shares.get(ability.id);
        return (
          <li key={ability.id}>
            <button
              type="button"
              onClick={() => openEntry("ability", ability.id)}
              className="w-full rounded-2xl bg-muted/60 px-3.5 py-3 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-bold">{ability.name}</span>
                {share ? (
                  <span className="font-heading text-xs font-bold text-primary tabular-nums">
                    {format.share(share)}
                  </span>
                ) : null}
              </span>
              <span className="mt-1 block text-[13px] leading-snug text-pretty text-muted-foreground">
                {translate(ability.description)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function OverviewPanel({ data, pokemon }: PanelProps) {
  const t = useText(TEXT);
  const [build] = getBuilds(data, pokemon).toSorted((a, b) => b.count - a.count);

  return (
    <div className="space-y-4">
      {build ? (
        <section>
          <h2 className="mb-2.5 px-1 font-heading text-base font-bold sm:text-lg">
            {t.build}
          </h2>
          <BuildCard build={build} data={data} />
        </section>
      ) : null}

      <PanelSection title={t.baseStats}>
        <StatBars stats={pokemon.stats} bst={pokemon.bst} />
      </PanelSection>

      <PanelSection
        title={t.battleStats}
        description={t.battleStatsNote(MAX_STAT_POINTS, TOTAL_STAT_POINTS)}
      >
        <LevelStats stats={pokemon.stats} />
      </PanelSection>

      <PanelSection title={t.abilities(pokemon.abilities.length)}>
        <Abilities data={data} pokemon={pokemon} />
      </PanelSection>

      <PanelSection title={t.matchups}>
        <TypeDefenses types={pokemon.types} />
      </PanelSection>

      <CountersSection data={data} pokemon={pokemon} />

      <Link
        href={`/pokemon/${pokemon.pokemonId}`}
        transitionTypes={["nav-forward"]}
        className="glass-panel flex items-center gap-3 rounded-3xl p-3.5 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring"
      >
        <PokeballMark className="size-10 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">{t.pokedex}</span>
          <span className="block text-xs text-muted-foreground">
            {t.pokedexNote}
          </span>
        </span>
        <ChevronRight className="size-5 text-muted-foreground" />
      </Link>
    </div>
  );
}
