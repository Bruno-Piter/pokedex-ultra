"use client";

import { Sparkle } from "lucide-react";
import { useLinkStatus } from "next/link";
import { memo, ViewTransition, type CSSProperties, type ReactNode } from "react";
import { FavoriteMark } from "@/features/pokemon/components/favorite";
import type { CatalogPokemon } from "@/lib/data/catalog";
import type { StatFilterStat } from "@/features/pokemon/types";
import { PokemonArtwork } from "@/features/pokemon/components/pokemon-artwork";
import { PokemonLink } from "@/features/pokemon/components/pokemon-link";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { formatDexNumber, getPokemonTypeColors } from "@/features/pokemon/utils/format";
import { STAT_SHORT_LABELS } from "@/features/pokemon/utils/stats-calculator";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: { average: "Avg" },
  pt: { average: "Média" },
  ja: { average: "平均" },
});

export const SPECIAL_LABELS = defineText({
  en: { legendary: "Legendary", mythical: "Mythical" },
  pt: { legendary: "Lendário", mythical: "Mítico" },
  ja: { legendary: "伝説", mythical: "幻" },
});

/** Glow around the card while its page is loading. */
export function PendingGlow() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden
      data-pending={pending}
      className="link-pending absolute inset-0 rounded-[inherit] ring-3 ring-white/70 ring-inset"
    />
  );
}

/** The number worth showing: BST, or the stat(s) the list is sorted by. */
export function useHighlightedStat(
  pokemon: Pick<CatalogPokemon, "stats" | "bst">,
  highlighted: readonly StatFilterStat[],
): { label: string; value: number; isTotal: boolean } {
  const t = useText(TEXT);
  const statLabels = useText(STAT_SHORT_LABELS);
  const stats = highlighted.length > 0 ? highlighted : (["bst"] as const);
  const total = stats.reduce(
    (sum, stat) => sum + (stat === "bst" ? pokemon.bst : pokemon.stats[stat]),
    0,
  );
  return {
    label: stats.length > 1 ? t.average : statLabels[stats[0]],
    value: Math.round(total / stats.length),
    isTotal: stats.length === 1 && stats[0] === "bst",
  };
}

/** Label and value pill for the bottom-right corner of a card. */
export function CardMetric({ label, value }: { label: string; value: ReactNode }) {
  return (
    <span className="flex items-baseline gap-1 rounded-full bg-black/40 px-2 py-1 font-heading leading-none whitespace-nowrap">
      <span className="text-[10px] font-semibold opacity-85">{label}</span>
      <span className="text-sm font-bold tabular-nums">{value}</span>
    </span>
  );
}

type TypeCardProps = {
  types: readonly string[];
  number: string;
  name: string;
  artwork: ReactNode;
  /** Top-right corner. */
  corner?: ReactNode;
  /** Bottom-right corner, next to the types. */
  metric?: ReactNode;
  link: ReactNode;
  enterDelay?: number | null;
};

/** Type-colored Pokémon card, shared by the Pokédex and the Champions lists. */
export function TypeCard({
  types,
  number,
  name,
  artwork,
  corner,
  metric,
  link,
  enterDelay = null,
}: TypeCardProps) {
  const [t1, t2] = getPokemonTypeColors(types);
  return (
    <article
      className={cn(
        "type-fill pressable group relative flex h-full flex-col overflow-hidden rounded-3xl p-3 sm:p-3.5",
        enterDelay !== null && "animate-card-in",
      )}
      style={
        {
          "--t1": t1,
          "--t2": t2,
          animationDelay: enterDelay ? `${enterDelay}ms` : undefined,
        } as CSSProperties
      }
    >
      <span
        aria-hidden
        className="pokeball-mark pointer-events-none absolute top-[14%] left-1/2 w-[86%] -translate-x-1/2 -rotate-12 text-white/12 transition-transform duration-700 ease-[var(--ease-out-expo)] [aspect-ratio:1] group-hover:rotate-12"
      />
      {link}

      <div className="pointer-events-none relative flex items-start justify-between gap-2">
        <span className="rounded-full bg-black/50 px-2 py-0.5 font-heading text-[11px] font-bold tabular-nums">
          {number}
        </span>
        {corner}
      </div>

      <div className="pointer-events-none relative -mt-3 min-h-0 flex-1 transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-1.5 group-hover:scale-110">
        {artwork}
      </div>

      <div className="pointer-events-none relative pt-1.5">
        <h3 className="line-clamp-2 font-heading text-[15px] leading-[1.15] font-bold text-balance sm:text-base">
          {name}
        </h3>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="flex gap-1">
            {types.map((type) => (
              <TypeIcon key={type} type={type} className="size-[22px] rounded-full ring-[1.5px] ring-white/85" />
            ))}
          </span>
          {metric}
        </div>
      </div>
    </article>
  );
}

type PokemonCardProps = {
  pokemon: CatalogPokemon;
  highlightedStats: readonly StatFilterStat[];
  /** Entrance animation delay in ms (null = no animation). */
  enterDelay: number | null;
};

export const PokemonCard = memo(function PokemonCard({
  pokemon,
  highlightedStats,
  enterDelay,
}: PokemonCardProps) {
  const labels = useText(SPECIAL_LABELS);
  const stat = useHighlightedStat(pokemon, highlightedStats);
  const special = pokemon.mythical ? labels.mythical : pokemon.legendary ? labels.legendary : null;

  return (
    <TypeCard
      types={pokemon.types}
      number={formatDexNumber(pokemon.speciesId)}
      name={pokemon.displayName}
      enterDelay={enterDelay}
      corner={
        <span className="flex items-center gap-1">
          <FavoriteMark
            id={pokemon.id}
            className="size-5.5 rounded-full bg-black/50 p-1 text-[#ff7d95]"
          />
          {special ? (
            <span
              title={special}
              className="flex size-5.5 items-center justify-center rounded-full bg-amber-300 text-amber-950 shadow-[0_0_14px_rgb(252_211_77/0.7)]"
            >
              <Sparkle className="size-3.5 fill-current" />
            </span>
          ) : null}
        </span>
      }
      metric={<CardMetric label={stat.label} value={stat.value} />}
      link={
        <PokemonLink pokemon={pokemon}>
          <PendingGlow />
        </PokemonLink>
      }
      artwork={
        <ViewTransition name={`pokemon-art-${pokemon.id}`} share="morph" default="none">
          <div className="relative size-full">
            <PokemonArtwork
              id={pokemon.id}
              alt=""
              flags={pokemon.sprites}
              sizes="(min-width: 640px) 200px, 45vw"
              eager={enterDelay !== null}
              className="drop-shadow-[0_10px_12px_rgb(0_0_0/0.35)]"
            />
          </div>
        </ViewTransition>
      }
    />
  );
});
