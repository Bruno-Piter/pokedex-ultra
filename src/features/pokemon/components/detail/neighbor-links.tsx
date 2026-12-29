"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import { PokemonArtwork } from "@/features/pokemon/components/pokemon-artwork";
import { formatDexNumber } from "@/features/pokemon/utils/format";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: { prev: "Previous", next: "Next" },
  pt: { prev: "Anterior", next: "Próximo" },
  ja: { prev: "前", next: "次" },
});

export type Neighbor = {
  href: string;
  id: number;
  name: string;
  num: number;
  sprites: number | undefined;
};

type Neighbors = { prev: Neighbor | null; next: Neighbor | null };

function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    !!target.closest(
      "input, textarea, select, [contenteditable='true'], [role='listbox'], [role='tablist'], [role='dialog']",
    )
  );
}

/**
 * Moves to the previous or next Pokémon (arrow keys work too). It replaces the
 * history entry, so after flipping through a few, Back returns to the list.
 */
export function useNeighborNavigation(prev: Neighbor | null, next: Neighbor | null) {
  const router = useRouter();
  const prevHref = prev?.href;
  const nextHref = next?.href;

  const go = useCallback(
    (direction: -1 | 1) => {
      const href = direction === 1 ? nextHref : prevHref;
      if (!href) return;
      router.replace(href, { transitionTypes: [direction === 1 ? "nav-forward" : "nav-back"] });
    },
    [nextHref, prevHref, router],
  );

  // Warm up the neighbors once this page has settled.
  useEffect(() => {
    const timer = setTimeout(() => {
      for (const href of [prevHref, nextHref]) if (href) router.prefetch(href);
    }, 800);
    return () => clearTimeout(timer);
  }, [prevHref, nextHref, router]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (isTypingTarget(event.target)) return;
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [go]);

  return { prev, next, go };
}

function NeighborLink({ neighbor, direction }: { neighbor: Neighbor | null; direction: "prev" | "next" }) {
  const t = useText(TEXT);
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  if (!neighbor) return <span className="w-44" aria-hidden />;

  return (
    <Link
      href={neighbor.href}
      replace
      transitionTypes={[direction === "next" ? "nav-forward" : "nav-back"]}
      className={cn(
        "group flex h-12 w-44 items-center gap-2 rounded-2xl border border-border bg-card/70 px-2 text-left transition-[background-color,transform] outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-ring active:scale-95",
        direction === "next" && "flex-row-reverse text-right",
      )}
      aria-label={`${t[direction]}: ${neighbor.name}`}
    >
      <Icon
        className={cn(
          "size-4 shrink-0 text-muted-foreground transition-transform",
          direction === "prev" ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5",
        )}
      />
      <span className="relative size-9 shrink-0">
        <PokemonArtwork id={neighbor.id} alt="" flags={neighbor.sprites} sizes="36px" />
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block font-heading text-[10px] font-semibold text-muted-foreground tabular-nums">
          {formatDexNumber(neighbor.num)}
        </span>
        <span className="block truncate text-xs font-bold">{neighbor.name}</span>
      </span>
    </Link>
  );
}

/** Links to the previous and next Pokémon, for the desktop toolbar. */
export function NeighborLinks({ prev, next, label }: Neighbors & { label: string }) {
  return (
    <nav className="flex items-center gap-2" aria-label={label}>
      <NeighborLink neighbor={prev} direction="prev" />
      <NeighborLink neighbor={next} direction="next" />
    </nav>
  );
}
