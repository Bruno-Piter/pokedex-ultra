import { Layers, Medal, Trophy, UsersRound } from "lucide-react";
import type { ComponentType } from "react";
import { PokeballIcon } from "@/components/brand/pokeball";

export type NavItem = {
  href: string;
  label: string;
  /** Shorter label for the phone dock. */
  shortLabel?: string;
  icon: ComponentType<{ className?: string }>;
  isActive: (pathname: string) => boolean;
};

const DATA_ROUTES = ["moves", "items", "abilities", "effects", "types"].map(
  (section) => `/champions/${section}`,
);

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Pokédex",
    icon: PokeballIcon,
    isActive: (pathname) => pathname === "/" || pathname.startsWith("/pokemon"),
  },
  {
    href: "/champions",
    label: "Champions",
    icon: Trophy,
    isActive: (pathname) =>
      pathname === "/champions" || pathname.startsWith("/champions/pokemon"),
  },
  {
    href: "/champions/tier-list",
    label: "Tier List",
    shortLabel: "Tiers",
    icon: Medal,
    isActive: (pathname) => pathname.startsWith("/champions/tier-list"),
  },
  {
    href: "/champions/teams",
    label: "Teams",
    icon: UsersRound,
    isActive: (pathname) => pathname.startsWith("/champions/teams"),
  },
  {
    href: "/champions/moves",
    label: "Data",
    icon: Layers,
    isActive: (pathname) => DATA_ROUTES.some((route) => pathname.startsWith(route)),
  },
];
