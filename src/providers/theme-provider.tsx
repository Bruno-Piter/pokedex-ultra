"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { DEFAULT_THEME, getTheme, THEME_IDS } from "@/lib/theme";

/** Sets the browser/PWA status bar color. */
export function setBrowserColor(color: string) {
  const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
  if (metas.length === 0) {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = color;
    document.head.appendChild(meta);
    return;
  }
  metas.forEach((meta) => {
    meta.content = color;
  });
}

/** Keeps the status bar in sync with the active theme. */
function ThemeColorSync() {
  const { theme } = useTheme();
  useEffect(() => setBrowserColor(getTheme(theme).background), [theme]);
  return null;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      themes={THEME_IDS}
      defaultTheme={DEFAULT_THEME}
      enableSystem={false}
      // `color-scheme` comes from the theme's CSS: next-themes only knows light/dark.
      enableColorScheme={false}
      disableTransitionOnChange
    >
      <ThemeColorSync />
      {children}
    </NextThemesProvider>
  );
}
