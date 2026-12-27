"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";
import { getTheme } from "@/lib/theme";
import { setBrowserColor } from "@/providers/theme-provider";

/** Paints the phone's status bar while `color` is set, then gives it back to the theme. */
export function useStatusBarColor(color: string | null) {
  const { theme } = useTheme();
  useEffect(() => {
    if (!color) return;
    setBrowserColor(color);
    return () => setBrowserColor(getTheme(theme).background);
  }, [color, theme]);
}
