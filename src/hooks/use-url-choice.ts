"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

/**
 * One-of-a-few choice kept in the URL (`?param=value`), so reloads, Back and
 * shared links keep it. Changing it replaces the current history entry.
 */
export function useUrlChoice<T extends string>(
  param: string,
  options: readonly T[],
  fallback: T,
): [T, (next: T) => void] {
  const current = useSearchParams().get(param) as T | null;
  const value = current && options.includes(current) ? current : fallback;

  const setValue = useCallback(
    (next: T) => {
      const params = new URLSearchParams(window.location.search);
      if (next === fallback) params.delete(param);
      else params.set(param, next);
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}`,
      );
    },
    [param, fallback],
  );

  return [value, setValue];
}
