"use client";

import { ChevronRight, Trophy } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { TierBadge } from "@/features/champions/components/tier-badge";
import { useChampions } from "@/features/champions/hooks/use-champions";
import { getPerformance } from "@/features/champions/utils/performance";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useText } from "@/lib/i18n/use-language";
import rosterIds from "../../../../data/champions/roster.json";

const TEXT = defineText({
  en: {
    title: "In Pokémon Champions",
    usage: (share: string) => `On ${share} of tournament teams`,
    fallback: "Stats, moves and matchups",
  },
  pt: {
    title: "No Pokémon Champions",
    usage: (share) => `Em ${share} dos times de torneio`,
    fallback: "Atributos, golpes e vantagens de tipo",
  },
  ja: {
    title: "ポケモンチャンピオンズでは",
    usage: (share) => `大会チームの${share}が採用`,
    fallback: "能力、技、タイプ相性",
  },
});

/** Tells who is in the game before the data loads, so the page doesn't jump. */
const ROSTER: ReadonlySet<number> = new Set(rosterIds);

/** Shortcut from a Pokédex page to the same Pokémon in Champions. */
export function InChampions({ pokemonId, slug }: { pokemonId: number; slug: string }) {
  const t = useText(TEXT);
  const format = useFormat();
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
        <span className="block text-sm leading-tight font-bold">{t.title}</span>
        <span className="mt-0.5 flex h-4 items-center text-xs text-muted-foreground">
          {performance ? (
            t.usage(format.share(performance.usage))
          ) : data || isError ? (
            t.fallback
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
