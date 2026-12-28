import { Layers, Medal, Trophy, UsersRound } from "lucide-react";
import type { ComponentType } from "react";
import { PokeballIcon } from "@/components/brand/pokeball";
import type { Localized } from "@/lib/i18n/language";

export type NavItem = {
  href: string;
  label: Localized<string>;
  /** Shorter label for the phone dock. */
  shortLabel?: Localized<string>;
  icon: ComponentType<{ className?: string }>;
  isActive: (pathname: string) => boolean;
};

const DATA_ROUTES = ["moves", "items", "abilities", "effects", "types"].map(
  (section) => `/champions/${section}`,
);

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: { en: "Pokédex", pt: "Pokédex" },
    icon: PokeballIcon,
    isActive: (pathname) => pathname === "/" || pathname.startsWith("/pokemon"),
  },
  {
    href: "/champions",
    label: { en: "Champions", pt: "Champions" },
    icon: Trophy,
    isActive: (pathname) =>
      pathname === "/champions" || pathname.startsWith("/champions/pokemon"),
  },
  {
    href: "/champions/tier-list",
    label: { en: "Tier List", pt: "Tier List" },
    shortLabel: { en: "Tiers", pt: "Tiers" },
    icon: Medal,
    isActive: (pathname) => pathname.startsWith("/champions/tier-list"),
  },
  {
    href: "/champions/teams",
    label: { en: "Teams", pt: "Times" },
    icon: UsersRound,
    isActive: (pathname) => pathname.startsWith("/champions/teams"),
  },
  {
    href: "/champions/moves",
    label: { en: "Data", pt: "Dados" },
    icon: Layers,
    isActive: (pathname) => DATA_ROUTES.some((route) => pathname.startsWith(route)),
  },
];
