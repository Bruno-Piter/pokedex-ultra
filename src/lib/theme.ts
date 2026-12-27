/** App themes. Colors live in app/styles/themes.css under [data-theme="<id>"]. */
export const THEMES = [
  {
    id: "dark",
    label: "Dark",
    scheme: "dark",
    background: "#0d0c1f",
    preview: { card: "#1b1937", accent: "#8f93ff", brand: "#ff6f6c" },
  },
  {
    id: "light",
    label: "Light",
    scheme: "light",
    background: "#f1f4ff",
    preview: { card: "#ffffff", accent: "#4338f5", brand: "#ee2f4a" },
  },
  {
    id: "champions",
    label: "Champions",
    scheme: "dark",
    background: "#120b07",
    preview: { card: "#2a1b12", accent: "#f6c443", brand: "#ff5a45" },
  },
  {
    id: "sakura",
    label: "Sakura",
    scheme: "light",
    background: "#fff1f5",
    preview: { card: "#fffcfa", accent: "#c8107a", brand: "#9a4fe0" },
  },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const THEME_IDS: ThemeId[] = THEMES.map((theme) => theme.id);
export const DEFAULT_THEME: ThemeId = "dark";

export function getTheme(id: string | undefined) {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}

/**
 * Splash screen and icon background. The maskable icon is painted on this same
 * color, so Android shows the Poké Ball alone instead of a tile on a backdrop.
 */
export const BRAND_BACKGROUND = "#0d0c1f";
