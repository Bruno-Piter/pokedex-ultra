import { useSyncExternalStore } from "react";

/**
 * A value kept in localStorage and shared across components and tabs.
 * `parse` gets what is stored (null when nothing is) and must always return a
 * valid value. The server renders `parse(null)`, so hydration matches.
 */
export function createStoredValue<T>(
  key: string,
  parse: (raw: string | null) => T,
  serialize: (value: T) => string,
) {
  const listeners = new Set<() => void>();
  const initial = parse(null);
  /** Used when storage is unavailable (private mode). */
  let memory: string | null = null;
  /** The same text gives the same object back, as useSyncExternalStore needs. */
  let cached: { raw: string | null; value: T } = { raw: null, value: initial };

  const read = (): T => {
    let raw = memory;
    try {
      raw = localStorage.getItem(key) ?? memory;
    } catch {
      // keep the in-memory value
    }
    if (raw !== cached.raw) cached = { raw, value: parse(raw) };
    return cached.value;
  };

  const write = (next: T) => {
    memory = serialize(next);
    try {
      localStorage.setItem(key, memory);
    } catch {
      // keep the in-memory value only
    }
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key) return;
      memory = event.newValue;
      listener();
    };
    listeners.add(listener);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  return {
    read,
    write,
    use: (): T => useSyncExternalStore(subscribe, read, () => initial),
  };
}
