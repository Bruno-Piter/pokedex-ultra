"use client";

import { useTheme } from "next-themes";
import { useCallback } from "react";
import { flushSync } from "react-dom";
import type { ThemeId } from "@/lib/theme";

/**
 * Changes the theme: the chosen Pokédex closes over the app and opens in its own
 * colors, also when it is the current one.
 */
export function useThemeSwitch() {
  const { theme, setTheme } = useTheme();

  const switchTheme = useCallback(
    (next: ThemeId) => {
      window.pokedexLaunch.preview(next, () => {
        flushSync(() => setTheme(next));
        // next-themes applies the attribute in an effect; the change must be complete now.
        document.documentElement.dataset.theme = next;
      });
    },
    [setTheme],
  );

  return { theme, switchTheme };
}
