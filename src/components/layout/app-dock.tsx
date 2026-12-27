"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { NavLink } from "@/components/layout/nav-link";
import { NAV_ITEMS } from "@/components/layout/navigation";
import { cn } from "@/lib/utils";

/** Bottom navigation for phones and tablets; the header links replace it on desktop. */
export function AppDock() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      style={{ viewTransitionName: "app-dock" }}
      className="app-dock pointer-events-none fixed inset-x-0 bottom-0 z-60 px-3 pt-8 pb-[max(0.625rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/70 to-transparent"
      />
      <ul className="pointer-events-auto mx-auto grid max-w-md grid-cols-5 rounded-[1.75rem] border border-border bg-popover/85 p-1.5 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.55)] backdrop-blur-xl backdrop-saturate-150">
        {NAV_ITEMS.map((item) => {
          const active = item.isActive(pathname);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <NavLink
                item={item}
                className={cn(
                  "relative flex h-[3.25rem] flex-col items-center justify-center gap-1 rounded-[1.35rem] text-[10.5px] leading-none font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95",
                  active ? "text-primary-foreground" : "text-muted-foreground",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="dock-pill"
                    transition={{ type: "spring", stiffness: 480, damping: 36 }}
                    className="absolute inset-0 rounded-[1.35rem] bg-primary shadow-lg shadow-primary/35"
                  />
                ) : null}
                <motion.span
                  className="relative flex"
                  animate={active ? { y: [0, -4, 0], scale: [1, 1.15, 1] } : { y: 0, scale: 1 }}
                  transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
                >
                  <Icon className="size-[1.3rem]" />
                </motion.span>
                <span className="relative">{item.shortLabel ?? item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
