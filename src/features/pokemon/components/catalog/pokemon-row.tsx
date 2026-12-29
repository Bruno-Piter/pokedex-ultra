"use client";

import { memo, ViewTransition, type CSSProperties } from "react";
import { FavoriteMark } from "@/features/pokemon/components/favorite";
import type { AbilityInfo, CatalogPokemon, FormKind } from "@/lib/data/catalog";
import type { StatFilterStat } from "@/features/pokemon/types";
import {
  PendingGlow,
  SPECIAL_LABELS,
  useHighlightedStat,
} from "@/features/pokemon/components/catalog/pokemon-card";
import { AbilityTooltip } from "@/features/pokemon/components/ability-tooltip";
import { PokemonArtwork } from "@/features/pokemon/components/pokemon-artwork";
import { PokemonLink } from "@/features/pokemon/components/pokemon-link";
import { TypeBadge } from "@/features/pokemon/components/type-badge";
import { ROW_GRID } from "@/features/pokemon/components/catalog/row-layout";
import { formatDexNumber, getPokemonTypeColors } from "@/features/pokemon/utils/format";
import {
  getStatValueColor,
  LIST_STAT_COLUMNS,
} from "@/features/pokemon/utils/stats-calculator";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

export const FORM_KIND_LABELS = defineText<Record<FormKind, string>>({
  en: {
    mega: "Mega Evolution",
    gmax: "Gigantamax",
    primal: "Primal",
    regional: "Regional form",
    other: "Alternate form",
  },
  pt: {
    mega: "Megaevolução",
    gmax: "Gigantamax",
    primal: "Primal",
    regional: "Forma regional",
    other: "Forma alternativa",
  },
  ja: {
    mega: "メガシンカ",
    gmax: "キョダイマックス",
    primal: "ゲンシカイキ",
    regional: "リージョンフォーム",
    other: "別のすがた",
  },
});

/** Phones have no stat columns: show BST, or the stat(s) being sorted by. */
function MobileMetric({
  pokemon,
  highlightedStats,
}: {
  pokemon: CatalogPokemon;
  highlightedStats: readonly StatFilterStat[];
}) {
  const { label, value, isTotal } = useHighlightedStat(pokemon, highlightedStats);
  return (
    <div className="flex w-9 flex-col items-center leading-none md:hidden">
      <span className="text-[10px] font-semibold text-muted-foreground">{label}</span>
      <span
        className="mt-1 font-heading text-sm font-bold tabular-nums"
        style={{ color: getStatValueColor(value, isTotal) }}
      >
        {value}
      </span>
    </div>
  );
}

type PokemonRowProps = {
  pokemon: CatalogPokemon;
  abilities: ReadonlyMap<string, AbilityInfo>;
  highlightedStats: readonly StatFilterStat[];
  /** Entrance animation delay in ms (null = no animation). */
  enterDelay: number | null;
};

export const PokemonRow = memo(function PokemonRow({
  pokemon,
  abilities,
  highlightedStats,
  enterDelay,
}: PokemonRowProps) {
  const formLabels = useText(FORM_KIND_LABELS);
  const specialLabels = useText(SPECIAL_LABELS);
  const [t1, t2] = getPokemonTypeColors(pokemon.types);

  return (
    <article
      className={cn(
        "type-card pressable group relative h-full rounded-2xl",
        enterDelay !== null && "animate-fade-up",
      )}
      style={
        {
          "--t1": t1,
          "--t2": t2,
          animationDelay: enterDelay ? `${enterDelay}ms` : undefined,
        } as CSSProperties
      }
    >
      <PokemonLink pokemon={pokemon}>
        <PendingGlow />
      </PokemonLink>

      <div
        className={cn(
          ROW_GRID,
          "pointer-events-none relative z-10 h-full items-center gap-3 px-3 md:px-4",
        )}
      >
        <ViewTransition name={`pokemon-art-${pokemon.id}`} share="morph" default="none">
          <div className="relative size-14 transition-transform duration-300 ease-[var(--ease-spring)] group-hover:scale-110 group-hover:-rotate-3 md:size-16">
            <PokemonArtwork
              id={pokemon.id}
              alt=""
              flags={pokemon.sprites}
              sizes="64px"
              className="drop-shadow-[0_6px_10px_rgb(0_0_0/0.35)]"
            />
          </div>
        </ViewTransition>

        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-heading text-[11px] leading-none font-semibold text-muted-foreground tabular-nums">
            {formatDexNumber(pokemon.speciesId)}
            <FavoriteMark id={pokemon.id} className="size-3 text-[#f43f5e]" />
          </p>
          <h3 className="mt-1 truncate font-heading text-[15px] leading-tight font-bold md:text-base">
            {pokemon.displayName}
          </h3>
          {pokemon.form ? (
            <p className="mt-0.5 truncate text-[11px] font-medium text-muted-foreground">
              {formLabels[pokemon.form.kind]}
            </p>
          ) : pokemon.legendary || pokemon.mythical ? (
            <p className="mt-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              {pokemon.mythical ? specialLabels.mythical : specialLabels.legendary}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-2.5 md:block">
          <MobileMetric pokemon={pokemon} highlightedStats={highlightedStats} />
          <div className="flex flex-col items-end gap-1 md:items-start">
            {pokemon.types.map((type) => (
              <TypeBadge key={type} type={type} size="sm" className="w-[5.1rem]" />
            ))}
          </div>
        </div>

        <div className="pointer-events-auto hidden min-w-0 space-y-0.5 text-[13px] md:block">
          {pokemon.abilities.map((ability) => (
            <AbilityTooltip
              key={ability.name}
              name={ability.name}
              hidden={ability.hidden}
              info={abilities.get(ability.name)}
            />
          ))}
        </div>

        {LIST_STAT_COLUMNS.map((stat) => {
          const value = stat === "bst" ? pokemon.bst : pokemon.stats[stat];
          const highlighted = highlightedStats.includes(stat);
          return (
            <p
              key={stat}
              className={cn(
                "hidden text-center font-heading text-sm font-semibold tabular-nums md:block",
                stat === "bst" && "font-bold",
                highlighted && "scale-110 font-bold underline decoration-2 underline-offset-4",
              )}
              style={{ color: getStatValueColor(value, stat === "bst") }}
            >
              {value}
            </p>
          );
        })}
      </div>
    </article>
  );
});
