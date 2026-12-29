"use client";

import { Backpack, CloudLightning, Shapes, Sparkles, Swords } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TAB_BAR_CLASS, tabClass, TabPill } from "@/components/ui/tab-bar";
import { useLanguage } from "@/lib/i18n/use-language";

const SECTIONS = [
  { href: "/champions/moves", label: { en: "Moves", pt: "Golpes", ja: "技" }, icon: Swords },
  { href: "/champions/items", label: { en: "Items", pt: "Itens", ja: "持ち物" }, icon: Backpack },
  { href: "/champions/abilities", label: {
    en: "Abilities",
    pt: "Habilidades",
    ja: "特性",
  }, icon: Sparkles },
  { href: "/champions/effects", label: {
    en: "Effects",
    pt: "Efeitos",
    ja: "効果",
  }, icon: CloudLightning },
  { href: "/champions/types", label: { en: "Types", pt: "Tipos", ja: "タイプ" }, icon: Shapes },
];

const NAV_LABEL = { en: "Champions data", pt: "Dados do Champions", ja: "チャンピオンズのデータ" };

/** Switches between the reference lists; Back leaves them all at once. */
export function DataNav() {
  const pathname = usePathname();
  const [language] = useLanguage();
  return (
    <nav aria-label={NAV_LABEL[language]} className="mb-3 lg:max-w-3xl">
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
                <span className="relative">{label[language]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
