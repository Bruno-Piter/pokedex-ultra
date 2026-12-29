"use client";

import { animate } from "framer-motion";
import { useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Spot = { left: number; width: number };

/**
 * Where the highlight of each bar was last seen. Kept outside React because
 * some bars are rebuilt on every navigation (each page renders its own).
 */
const lastSpots = new Map<string, Spot & { time: number }>();

/** A bar that comes back later than this (ms) shows its highlight already in place. */
const MAX_GAP = 600;

const SPRING = { type: "spring", stiffness: 480, damping: 36 } as const;

/** Position inside the bar, so scrolling or a taller header never counts as movement. */
function measure(marker: HTMLElement): Spot {
  const bar = marker.closest("ul, [role='tablist'], [role='radiogroup']");
  const { left, width } = marker.getBoundingClientRect();
  return { left: left - (bar?.getBoundingClientRect().left ?? 0), width };
}

/**
 * Highlight behind the active item of a bar: render it inside that item, which
 * must be `relative`. When another item becomes active it slides there, only
 * ever sideways. `bar` identifies the bar.
 */
export function SlidingMarker({ bar, className }: { bar: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const marker = ref.current;
    if (!marker) return;
    const from = lastSpots.get(bar);
    const to = measure(marker);
    let slide: ReturnType<typeof animate> | undefined;

    if (
      from &&
      performance.now() - from.time < MAX_GAP &&
      (from.left !== to.left || from.width !== to.width) &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const x = from.left - to.left;
      marker.style.transform = `translateX(${x}px)`;
      marker.style.width = `${from.width}px`;
      slide = animate(marker, { x: [x, 0], width: [from.width, to.width] }, SPRING);
      // Back to `inset-0`, so the highlight follows the item when the bar resizes.
      slide.then(() => marker.removeAttribute("style"));
    }

    return () => {
      // Still in the page at this point: a slide cut short continues from here.
      const spot = measure(marker);
      slide?.stop();
      if (spot.width > 0) lastSpots.set(bar, { ...spot, time: performance.now() });
      // React may run this effect again on the same marker, which must measure where it belongs.
      marker.removeAttribute("style");
    };
  }, [bar]);

  return <span ref={ref} aria-hidden className={cn("absolute inset-0", className)} />;
}
