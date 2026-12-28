"use client";

import { createStoredValue } from "@/lib/stored-value";

/** One-of-a-few user preference kept in localStorage. The server renders `fallback`. */
export function createStoredChoice<T extends string>(
  key: string,
  options: readonly T[],
  fallback: T,
) {
  const choice = createStoredValue<T>(
    key,
    (raw) => options.find((option) => option === raw) ?? fallback,
    (value) => value,
  );
  return function useStoredChoice(): [T, (next: T) => void] {
    return [choice.use(), choice.write];
  };
}
