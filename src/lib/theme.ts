/**
 * App themes. Each one is a Pokédex, and the app runs inside its screen: colors
 * in app/styles/themes.css and the device in styles/shell.css, both under
 * [data-theme="<id>"]; its opening in components/launch, sound in public/sounds.
 */
export const THEMES = [
  {
    id: "kanto",
    label: "Kanto",
    scheme: "light",
    background: "#fdf2e7",
    /** Top of the device, for the browser bars and the phone's status bar. */
    shell: "#dd2a37",
    /** The bottom of the device is light, so the phone's own buttons have to be dark. */
    darkButtons: false,
  },
  {
    id: "sinnoh",
    label: "Sinnoh",
    scheme: "light",
    background: "#edf1f8",
    shell: "#dfe6f3",
    darkButtons: true,
  },
  {
    id: "rotom",
    label: "Rotom",
    scheme: "dark",
    background: "#0a1024",
    shell: "#ff9a4a",
    darkButtons: false,
  },
  {
    id: "ultra",
    label: "Ultra",
    scheme: "dark",
    background: "#05070f",
    shell: "#0b1022",
    darkButtons: false,
  },
] as const;

export type Theme = (typeof THEMES)[number];
export type ThemeId = Theme["id"];

export const THEME_IDS: ThemeId[] = THEMES.map((theme) => theme.id);
export const DEFAULT_THEME: ThemeId = "kanto";

export function getTheme(id: string | undefined): Theme {
  return THEMES.find((theme) => theme.id === id) ?? getTheme(DEFAULT_THEME);
}

/**
 * Splash screen and icon background. The maskable icon is painted on this same
 * color, so Android shows the Poké Ball alone instead of a tile on a backdrop.
 */
export const BRAND_BACKGROUND = "#0d0c1f";
