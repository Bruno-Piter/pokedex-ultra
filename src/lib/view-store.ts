import { useSyncExternalStore } from "react";
import type { ScrollMemory } from "@/components/layout/virtual-grid";

/**
 * State of a list screen (filters and scroll position) that must survive
 * opening an entry and coming back. Lives in memory while the app is open.
 */
export function createViewStore<T extends object>(initial: T) {
  let state = initial;
  let scrollY = 0;
  const listeners = new Set<() => void>();

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const scroll: ScrollMemory = {
    get: () => scrollY,
    save: (next) => {
      scrollY = next;
    },
  };

  return {
    use: () => useSyncExternalStore(subscribe, () => state, () => initial),
    set: (update: Partial<T>) => {
      state = { ...state, ...update };
      listeners.forEach((listener) => listener());
    },
    reset: () => {
      state = initial;
      listeners.forEach((listener) => listener());
    },
    scroll,
  };
}
