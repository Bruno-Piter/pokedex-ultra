import type { ReactNode } from "react";
import type { ChampionsPokemon } from "@/lib/data/champions";
import { ChampionsLink } from "@/features/champions/components/champions-link";
import { PokemonAvatar } from "@/features/champions/components/pokemon-tile";
import { getTypeColor } from "@/features/pokemon/utils/format";
import { cn } from "@/lib/utils";

export type RankingEntry = {
  pokemon: ChampionsPokemon;
  /** Length of the bar, 0–1. */
  bar: number;
  value: ReactNode;
  detail?: ReactNode;
};

/** Numbered Pokémon with a bar in their type's color. */
export function RankingList({
  entries,
  tab,
  className,
}: {
  entries: readonly RankingEntry[];
  /** Tab opened on the Pokémon's page. */
  tab?: string;
  className?: string;
}) {
  return (
    <ol className={cn("space-y-0.5", className)}>
      {entries.map(({ pokemon, bar, value, detail }, index) => (
        <li key={pokemon.id} className="break-inside-avoid">
          <ChampionsLink
            pokemon={pokemon}
            tab={tab}
            className="flex items-center gap-3 rounded-2xl px-1.5 py-2 transition-colors outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring"
          >
            <span className="w-5 shrink-0 text-center font-heading text-sm font-black text-muted-foreground tabular-nums">
              {index + 1}
            </span>
            <PokemonAvatar pokemon={pokemon} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold">{pokemon.name}</span>
                <span className="flex shrink-0 items-center gap-1.5 font-heading text-sm font-bold tabular-nums">
                  {detail}
                  {value}
                </span>
              </span>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted">
                <span
                  className="animate-bar block h-full rounded-full"
                  style={{
                    width: `${Math.min(100, bar * 100)}%`,
                    background: getTypeColor(pokemon.types[0]),
                    animationDelay: `${index * 40}ms`,
                  }}
                />
              </span>
            </span>
          </ChampionsLink>
        </li>
      ))}
    </ol>
  );
}
