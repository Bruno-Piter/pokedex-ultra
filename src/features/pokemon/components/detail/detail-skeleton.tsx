"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useText } from "@/lib/i18n/use-language";

const LABEL = { en: "Loading Pokémon", pt: "Carregando Pokémon", ja: "ポケモンを読み込み中" };

/** Placeholder with the shape of DetailLayout (shown when a page is opened directly). */
export function DetailSkeleton({ tabs = 4 }: { tabs?: number }) {
  const label = useText(LABEL);
  return (
    <main
      className="mx-auto w-full max-w-[88rem] lg:px-safe lg:pt-5 lg:pb-[calc(3.5rem+var(--dock-h))]"
      aria-busy
      aria-label={label}
    >
      <Skeleton className="mb-4 hidden h-10 w-24 rounded-xl lg:block" />
      <div className="lg:grid lg:grid-cols-[25rem_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className="hero-top flex skeleton-shimmer flex-col items-center px-4 pb-12 lg:rounded-4xl lg:pb-7">
          <div className="h-9" />
          <div className="aspect-square w-[min(66vw,17.5rem)] rounded-full bg-foreground/6 lg:w-[19.5rem]" />
          <div className="mt-3 h-9 w-48 rounded-xl bg-foreground/8" />
          <div className="mt-2 h-4 w-28 rounded-lg bg-foreground/6" />
          <div className="mt-3 h-8 w-40 rounded-full bg-foreground/8" />
        </div>

        <div className="relative z-10 -mt-7 rounded-t-4xl bg-background px-safe pt-4 pb-dock lg:mt-0 lg:rounded-none lg:bg-transparent lg:p-0">
          <div className="mx-auto max-w-3xl space-y-3 lg:max-w-none">
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-[3.6rem] rounded-2xl" />
              ))}
            </div>
            <div
              className="grid gap-1 rounded-2xl bg-muted/60 p-1"
              style={{ gridTemplateColumns: `repeat(${tabs}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: tabs }).map((_, index) => (
                <Skeleton key={index} className="h-12 rounded-xl sm:h-11" />
              ))}
            </div>
            <Skeleton className="h-40 rounded-3xl" />
            <Skeleton className="h-64 rounded-3xl" />
          </div>
        </div>
      </div>
    </main>
  );
}
