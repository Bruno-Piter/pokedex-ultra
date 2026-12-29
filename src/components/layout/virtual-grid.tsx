"use client";

import { defaultRangeExtractor, useWindowVirtualizer, type Range } from "@tanstack/react-virtual";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { isRailDragging } from "@/components/layout/scroll-rail";

export type GridLayout = { columns: number; gap: number; height: number };

export type ScrollMemory = { get: () => number; save: (scrollY: number) => void };

type VirtualGridProps<T> = {
  items: readonly T[];
  getKey: (item: T) => string | number;
  /** Columns and item size for a list `width` px wide. Must be a stable function. */
  getLayout: (width: number) => GridLayout;
  /** `enterDelay` is set (ms) only for the first items of a new result list. */
  renderItem: (item: T, enterDelay: number | null) => ReactNode;
  /** Identifies the current filters: when it changes, the list goes back to its top. */
  signature: string;
  /**
   * Where the scroll position is remembered between visits. Another memory
   * means another list in the same place: it opens where it was left.
   */
  scroll: ScrollMemory;
};

const INTRO_ITEMS = 18;
const INTRO_STEP_MS = 26;
const INTRO_DURATION_MS = 1000;

/**
 * Rows to render. Those beyond the screen get ready for the next swipe; when the
 * scrollbar is dragged nothing is near the last place, and they only cost time.
 */
const getRows = (range: Range) =>
  defaultRangeExtractor(isRailDragging() ? { ...range, overscan: 0 } : range);

/** Lists already seen, by their scroll memory: on the way back they show up at once. */
const introduced = new WeakSet<ScrollMemory>();

/**
 * Window-scrolled virtual grid: only the rows on screen are in the DOM, so
 * scrolling through all ~1,350 Pokémon stays smooth. One column makes it a
 * list. Restores the scroll position when coming back from another page.
 */
export function VirtualGrid<T>({
  items,
  getKey,
  getLayout,
  renderItem,
  signature,
  scroll,
}: VirtualGridProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, top: 0 });

  // Width of the list and its distance from the top of the document.
  useLayoutEffect(() => {
    const element = listRef.current;
    if (!element) return;
    const update = () => {
      const rect = element.getBoundingClientRect();
      const next = { width: Math.floor(rect.width), top: Math.round(rect.top + window.scrollY) };
      setBox((current) =>
        current.width === next.width && current.top === next.top ? current : next,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    if (element.parentElement) observer.observe(element.parentElement);
    return () => observer.disconnect();
  }, []);

  const measured = box.width > 0;
  const { columns, gap, height } = useMemo(() => getLayout(box.width || 360), [getLayout, box.width]);

  const virtualizer = useWindowVirtualizer({
    count: measured ? Math.ceil(items.length / columns) : 0,
    estimateSize: () => height,
    gap,
    overscan: columns > 1 ? 3 : 6,
    rangeExtractor: getRows,
    scrollMargin: box.top,
    initialOffset: scroll.get,
  });

  // Keep the same items on screen when the layout changes (rotation, resize).
  const firstVisible = useRef(0);
  const previousColumns = useRef(columns);
  useLayoutEffect(() => {
    virtualizer.measure();
    if (previousColumns.current !== columns) {
      previousColumns.current = columns;
      if (window.scrollY > box.top) {
        virtualizer.scrollToIndex(Math.floor(firstVisible.current / columns), { align: "start" });
      }
    }
  }, [columns, height, gap, virtualizer, box.top]);

  // Restore the previous position once, when coming back to the list.
  const restored = useRef(false);
  useLayoutEffect(() => {
    if (restored.current || !measured || items.length === 0) return;
    restored.current = true;
    const saved = scroll.get();
    if (saved > 0) window.scrollTo(0, saved);
  }, [measured, items.length, scroll]);

  // Remember the position while mounted (layout effect: the listener is gone
  // before the next page renders, so its scroll-to-top isn't recorded).
  useLayoutEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        scroll.save(window.scrollY);
        const row = virtualizer.getVirtualItems().find((entry) => entry.end > window.scrollY);
        firstVisible.current = (row?.index ?? 0) * previousColumns.current;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [scroll, virtualizer]);

  // New filters: jump back to the top of the results and replay the intro.
  // Another list: go to where it was left, without an intro if it was already seen.
  const [intro, setIntro] = useState(() => ({
    signature,
    scroll,
    active: !introduced.has(scroll),
  }));
  if (intro.signature !== signature || intro.scroll !== scroll) {
    setIntro({ signature, scroll, active: intro.scroll === scroll || !introduced.has(scroll) });
  }

  const previous = useRef({ signature, scroll });
  useLayoutEffect(() => {
    const last = previous.current;
    if (last.signature === signature && last.scroll === scroll) return;
    previous.current = { signature, scroll };
    if (last.scroll !== scroll) {
      window.scrollTo({ top: scroll.get() });
      return;
    }
    const headerHeight =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
    const listTop = Math.max(0, box.top - headerHeight - 120);
    if (window.scrollY > listTop) window.scrollTo({ top: listTop });
  }, [signature, scroll, box.top]);

  useEffect(() => {
    introduced.add(scroll);
  }, [scroll]);

  useEffect(() => {
    if (!intro.active) return;
    const timer = setTimeout(
      () => setIntro((current) => ({ ...current, active: false })),
      INTRO_DURATION_MS,
    );
    return () => clearTimeout(timer);
  }, [intro.active, intro.signature]);

  return (
    <div ref={listRef} className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
      {virtualizer.getVirtualItems().map((row) => {
        const start = row.index * columns;
        return (
          <div
            key={row.key}
            className="absolute top-0 left-0 grid w-full"
            style={{
              height,
              gap,
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              transform: `translateY(${row.start - virtualizer.options.scrollMargin}px)`,
            }}
          >
            {items.slice(start, start + columns).map((item, offset) => {
              const index = start + offset;
              return (
                <div key={getKey(item)} className="min-w-0">
                  {renderItem(
                    item,
                    intro.active && index < INTRO_ITEMS ? index * INTRO_STEP_MS : null,
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
