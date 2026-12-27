"use client";

import { useTheme } from "next-themes";
import { useCallback } from "react";
import { flushSync } from "react-dom";
import type { ThemeId } from "@/lib/theme";

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

/** Changes the theme with a circular reveal that grows from `origin`. */
export function useThemeSwitch() {
  const { theme, setTheme } = useTheme();

  const switchTheme = useCallback(
    (next: ThemeId, origin: Element) => {
      if (next === theme) return;
      const doc = document as ViewTransitionDocument;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!doc.startViewTransition || reduceMotion) {
        setTheme(next);
        return;
      }

      const root = document.documentElement;
      const rect = origin.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.style.setProperty("--reveal-x", `${x}px`);
      root.style.setProperty("--reveal-y", `${y}px`);
      root.style.setProperty("--reveal-r", `${radius}px`);
      root.dataset.themeTransition = "";

      const transition = doc.startViewTransition(() => {
        flushSync(() => setTheme(next));
        // next-themes applies the attribute in an effect; the snapshot needs it now.
        root.dataset.theme = next;
      });
      transition.finished.finally(() => {
        delete root.dataset.themeTransition;
      });
    },
    [theme, setTheme],
  );

  return { theme, switchTheme };
}
