"use client";

import { ChevronRight, Trophy } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { TierBadge } from "@/features/champions/components/tier-badge";
import { useChampions } from "@/features/champions/hooks/use-champions";
import { formatShare } from "@/features/champions/utils/format";
import { getPerformance } from "@/features/champions/utils/performance";
import rosterIds from "../../../../data/champions/roster.json";

/** Tells who is in the game before the data loads, so the page doesn't jump. */
const ROSTER: ReadonlySet<number> = new Set(rosterIds);

/** Shortcut from a Pokédex page to the same Pokémon in Champions. */
export function InChampions({ pokemonId, slug }: { pokemonId: number; slug: string }) {
  const { data, isError } = useChampions();
  const pokemon = data?.byPokemonId.get(pokemonId);
  if (data ? !pokemon : !ROSTER.has(pokemonId)) return null;

  const performance = data && pokemon ? getPerformance(data, pokemon) : undefined;
  return (
    <Link
      href={`/champions/pokemon/${pokemon?.slug ?? slug}`}
      transitionTypes={["nav-forward"]}
      className="glass-panel flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-[background-color,scale] outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring active:scale-[0.985]"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#ffe08a] to-[#ff9b2f] text-[#3d1a00] shadow-[inset_0_1px_0_rgb(255_255_255/0.6)]">
        <Trophy className="size-4.5" strokeWidth={2.25} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm leading-tight font-bold">In Pokémon Champions</span>
        <span className="mt-0.5 flex h-4 items-center text-xs text-muted-foreground">
          {performance ? (
            `On ${formatShare(performance.usage)} of tournament teams`
          ) : data || isError ? (
            "Stats, moves and matchups"
          ) : (
            <Skeleton className="h-3 w-36" />
          )}
        </span>
      </span>
      {performance?.tier ? <TierBadge tier={performance.tier} size="md" /> : null}
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
    </Link>
  );
}
