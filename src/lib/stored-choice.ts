"use client";

import { useSyncExternalStore } from "react";

/**
 * One-of-a-few user preference kept in localStorage and shared across
 * components and tabs. The server renders `fallback`, so hydration matches.
 */
export function createStoredChoice<T extends string>(
  key: string,
  options: readonly T[],
  fallback: T,
) {
  const listeners = new Set<() => void>();
  /** Used when storage is unavailable (private mode). */
  let memory: T | null = null;

  const read = (): T => {
    try {
      const stored = localStorage.getItem(key) as T | null;
      if (stored && options.includes(stored)) return stored;
    } catch {
      // fall through
    }
    return memory ?? fallback;
  };

  const write = (next: T) => {
    memory = next;
    try {
      localStorage.setItem(key, next);
    } catch {
      // keep the in-memory value only
    }
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) listener();
    };
    listeners.add(listener);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  return function useStoredChoice(): [T, (next: T) => void] {
    return [useSyncExternalStore(subscribe, read, () => fallback), write];
  };
}
