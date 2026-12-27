"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { DEFAULT_THEME, getTheme, THEME_IDS } from "@/lib/theme";

/** Tells the browser, or the Android app, which colors the theme uses. */
function BrowserThemeSync() {
  const { theme } = useTheme();
  useEffect(() => {
    const { scheme, shell, darkButtons } = getTheme(theme);
    const setMeta = (name: string, content: string) => {
      for (const meta of document.querySelectorAll(`meta[name="${name}"]`)) {
        meta.setAttribute("content", content);
      }
    };
    setMeta("theme-color", shell);
    // Keeps the browser's own dark mode away. The script in lib/launch.ts creates the tag.
    setMeta("color-scheme", `only ${scheme}`);
    window.PokedexUltraApp?.setDarkButtons(darkButtons);
  }, [theme]);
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
      <BrowserThemeSync />
      {children}
    </NextThemesProvider>
  );
}
