import { Backpack, CloudLightning, Medal, Shapes, Sparkles, Swords, UsersRound } from "lucide-react";
import Link from "next/link";
import type { ComponentType } from "react";
import { PokeballIcon } from "@/components/brand/pokeball";

const SECTIONS: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  color: string;
}[] = [
  { href: "/champions/pokemon", label: "Pokémon", icon: PokeballIcon, color: "#f0384f" },
  { href: "/champions/tier-list", label: "Tier List", icon: Medal, color: "#d98a00" },
  { href: "/champions/teams", label: "Teams", icon: UsersRound, color: "#1f86f2" },
  { href: "/champions/moves", label: "Moves", icon: Swords, color: "#e8590c" },
  { href: "/champions/items", label: "Items", icon: Backpack, color: "#0c9a62" },
  { href: "/champions/abilities", label: "Abilities", icon: Sparkles, color: "#8250f0" },
  { href: "/champions/effects", label: "Effects", icon: CloudLightning, color: "#0b91a8" },
  { href: "/champions/types", label: "Types", icon: Shapes, color: "#d6339c" },
];

/** Shortcuts to every Champions screen. */
export function SectionLinks() {
  return (
    <nav aria-label="Champions sections">
      <ul className="grid grid-cols-4 gap-x-2 gap-y-3.5 lg:grid-cols-8">
        {SECTIONS.map(({ href, label, icon: Icon, color }) => (
          <li key={href}>
            <Link
              href={href}
              className="group flex flex-col items-center gap-1.5 rounded-2xl text-xs font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95"
            >
              <span
                className="flex size-14 items-center justify-center rounded-[1.25rem] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_10px_20px_-10px_var(--tile)] transition-transform duration-300 ease-[var(--ease-spring)] group-hover:-translate-y-1 group-hover:scale-105 lg:size-16"
                style={
                  {
                    "--tile": color,
                    background: `linear-gradient(150deg, color-mix(in oklab, ${color}, white 26%), ${color} 62%)`,
                  } as React.CSSProperties
                }
              >
                <Icon className="size-6 lg:size-7" />
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
