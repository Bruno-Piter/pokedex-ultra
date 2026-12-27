"use client";

import { Backpack, CloudLightning, Shapes, Sparkles, Swords } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TAB_BAR_CLASS, tabClass, TabPill } from "@/components/ui/tab-bar";

const SECTIONS = [
  { href: "/champions/moves", label: "Moves", icon: Swords },
  { href: "/champions/items", label: "Items", icon: Backpack },
  { href: "/champions/abilities", label: "Abilities", icon: Sparkles },
  { href: "/champions/effects", label: "Effects", icon: CloudLightning },
  { href: "/champions/types", label: "Types", icon: Shapes },
];

/** Switches between the reference lists; Back leaves them all at once. */
export function DataNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Champions data" className="mb-3 lg:max-w-3xl">
      <ul className={TAB_BAR_CLASS}>
        {SECTIONS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                replace
                aria-current={active ? "page" : undefined}
                className={tabClass(active)}
              >
                {active ? <TabPill bar="champions-data" /> : null}
                <Icon className="relative size-4" />
                <span className="relative">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
