"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { ROW_GAP } from "@/features/pokemon/components/catalog/row-layout";
import { useText } from "@/lib/i18n/use-language";

const LABEL = { en: "Loading Pokémon", pt: "Carregando Pokémon", ja: "ポケモンを読み込み中" };

/** Same breakpoints as getCardGrid, so nothing jumps when the data arrives. */
export function CardGridSkeleton({ cards = 15 }: { cards?: number }) {
  const label = useText(LABEL);
  return (
    <div
      className="grid grid-cols-2 gap-2.5 min-[552px]:grid-cols-3 sm:gap-3.5 min-[748px]:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 min-[1390px]:grid-cols-5"
      aria-busy
      aria-label={label}
    >
      {Array.from({ length: cards }).map((_, index) => (
        <Skeleton
          key={index}
          className="aspect-[1/1.2] rounded-3xl"
          style={{ opacity: Math.max(0.15, 1 - index * 0.06) }}
        />
      ))}
    </div>
  );
}

export function RowListSkeleton({ rows = 10 }: { rows?: number }) {
  const label = useText(LABEL);
  return (
    <div className="flex flex-col" style={{ gap: ROW_GAP }} aria-busy aria-label={label}>
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton
          key={index}
          className="h-[78px] rounded-2xl md:h-[84px]"
          style={{ opacity: 1 - index * 0.08 }}
        />
      ))}
    </div>
  );
}
