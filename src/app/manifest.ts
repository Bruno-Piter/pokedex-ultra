import type { MetadataRoute } from "next";
import { BRAND_BACKGROUND } from "@/lib/theme";

const pngIcon = (name: string, size: number, purpose: "any" | "maskable" | "monochrome") => ({
  src: `/icons/${name}-${size}.png`,
  sizes: `${size}x${size}`,
  type: "image/png",
  purpose,
});

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Pokédex Ultra",
    short_name: "Pokédex",
    description:
      "Every Pokémon with stats, moves and evolutions, plus a Pokémon Champions mode: tier list, meta builds and teams.",
    lang: "en",
    start_url: "/",
    scope: "/",
    // No status bar where the browser allows it.
    display: "fullscreen",
    display_override: ["fullscreen", "standalone"],
    orientation: "any",
    // Must match the maskable icon's background (scripts/build-icons.mjs).
    background_color: BRAND_BACKGROUND,
    theme_color: BRAND_BACKGROUND,
    categories: ["games", "entertainment", "reference"],
    icons: [
      pngIcon("pokeball", 192, "any"),
      pngIcon("pokeball", 512, "any"),
      pngIcon("maskable", 192, "maskable"),
      pngIcon("maskable", 512, "maskable"),
      pngIcon("monochrome", 512, "monochrome"),
    ],
    shortcuts: [
      { name: "Champions", url: "/champions" },
      { name: "Tier list", url: "/champions/tier-list" },
      { name: "Teams", url: "/champions/teams" },
    ].map((shortcut) => ({
      ...shortcut,
      icons: [{ src: "/icons/pokeball-192.png", sizes: "192x192", type: "image/png" }],
    })),
  };
}
