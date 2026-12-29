"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { NavLink } from "@/components/layout/nav-link";
import { NAV_ITEMS } from "@/components/layout/navigation";
import { SlidingMarker } from "@/components/ui/sliding-marker";
import { useLanguage } from "@/lib/i18n/use-language";

const LABEL = { en: "Main", pt: "Principal", ja: "メイン" };

/** Bottom navigation for phones and tablets; the header links replace it on desktop. */
export function AppDock() {
  const pathname = usePathname();
  const [language] = useLanguage();

  return (
    <nav
      aria-label={LABEL[language]}
      style={{ viewTransitionName: "app-dock" }}
      className="app-dock fixed inset-x-0 bottom-0 z-60 lg:hidden"
    >
      <span aria-hidden className="shell-lip shell-lip-bottom" />
      <ul className="mx-auto grid max-w-lg grid-cols-5 gap-1.5 px-3 pt-2">
        {NAV_ITEMS.map((item) => {
          const active = item.isActive(pathname);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <NavLink
                item={item}
                data-active={active || undefined}
                className="shell-key relative flex h-[3.25rem] flex-col items-center justify-center gap-1 text-[10.5px] leading-none font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95"
              >
                {active ? <SlidingMarker bar="dock" className="shell-marker" /> : null}
                <motion.span
                  className="relative flex"
                  animate={active ? { y: [0, -4, 0], scale: [1, 1.15, 1] } : { y: 0, scale: 1 }}
                  transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
                >
                  <Icon className="size-[1.3rem]" />
                </motion.span>
                <span className="relative">{(item.shortLabel ?? item.label)[language]}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
