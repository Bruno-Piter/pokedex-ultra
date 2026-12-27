"use client";

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { PokeballMark } from "@/components/brand/pokeball";
import { AppearanceMenu } from "@/components/layout/appearance-menu";
import { NavLink } from "@/components/layout/nav-link";
import { NAV_ITEMS } from "@/components/layout/navigation";
import { useScrolledPast } from "@/hooks/use-window-scroll";
import { cn } from "@/lib/utils";

type HeaderProps = {
  /** Search field: beside the links on desktop, on its own row on phones. */
  search?: ReactNode;
  /** Extra buttons shown before the appearance menu. */
  actions?: ReactNode;
  /**
   * Detail pages on phones: back button and title instead of the logo. The bar
   * is see-through over the colored hero and turns solid once it scrolls away.
   */
  page?: { title: string; onBack: () => void };
};

/** Scroll distance (px) after which a detail page's hero is mostly gone. */
export const HERO_SCROLL = 300;

/** Publishes the visible header height as --header-h for sticky elements below it. */
function useHeaderHeightVar(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => {
      const hidden = Math.abs(parseFloat(getComputedStyle(element).top)) || 0;
      document.documentElement.style.setProperty(
        "--header-h",
        `${element.getBoundingClientRect().height - hidden}px`,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
}

function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center gap-0.5">
        {NAV_ITEMS.map((item) => {
          const active = item.isActive(pathname);
          return (
            <li key={item.href}>
              <NavLink
                item={item}
                className={cn(
                  "relative flex h-10 items-center rounded-xl px-3.5 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="header-pill"
                    transition={{ type: "spring", stiffness: 480, damping: 38 }}
                    className="absolute inset-0 rounded-xl bg-accent ring-1 ring-border ring-inset"
                  />
                ) : null}
                <span className="relative">{item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Header({ search, actions, page }: HeaderProps) {
  const ref = useRef<HTMLElement>(null);
  const scrolled = useScrolledPast(12);
  const pastHero = useScrolledPast(HERO_SCROLL);
  useHeaderHeightVar(ref);

  return (
    <header
      ref={ref}
      style={{ viewTransitionName: "site-header" }}
      className={cn(
        "sticky z-40 pt-safe transition-[background-color,box-shadow] duration-300",
        // With a search row, only that row stays on screen when scrolling a phone.
        search ? "-top-14 lg:top-0" : "top-0",
        scrolled && (page ? "lg:header-solid" : "header-solid"),
        // See-through header: taps reach the hero's own buttons underneath.
        page && (pastHero ? "max-lg:header-solid" : "max-lg:pointer-events-none"),
      )}
    >
      {page ? (
        <div className="flex h-14 items-center gap-2 px-safe lg:hidden">
          <button
            type="button"
            onClick={page.onBack}
            aria-label="Back"
            className={cn(
              "pointer-events-auto flex size-10 shrink-0 items-center justify-center rounded-full transition-colors duration-300 outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-90",
              pastHero ? "bg-muted text-foreground" : "bg-black/35 text-white",
            )}
          >
            <ArrowLeft className="size-5" />
          </button>
          <p
            aria-hidden
            className={cn(
              "min-w-0 flex-1 truncate pr-12 text-center font-heading text-base font-bold transition-[opacity,translate] duration-300",
              !pastHero && "translate-y-2 opacity-0",
            )}
          >
            {page.title}
          </p>
        </div>
      ) : null}

      <div
        className={cn(
          "mx-auto flex h-14 max-w-[96rem] items-center gap-2 px-safe lg:h-16 lg:gap-5",
          page && "max-lg:hidden",
        )}
      >
        <NavLink
          item={NAV_ITEMS[0]}
          className={cn(
            "group flex shrink-0 items-center gap-2.5 rounded-xl pr-1 outline-none focus-visible:ring-3 focus-visible:ring-ring",
            search && scrolled && "max-lg:opacity-0",
            "transition-opacity duration-200",
          )}
          aria-label="Pokédex Ultra — home"
        >
          <PokeballMark className="size-9 transition-transform duration-500 ease-[var(--ease-spring)] group-hover:rotate-[-18deg] group-hover:scale-110 group-active:scale-90" />
          <span className="font-heading text-[1.05rem] font-extrabold tracking-tight sm:text-lg">
            Pokédex <span className="text-gradient-brand">Ultra</span>
          </span>
        </NavLink>

        <DesktopNav />

        <div className="hidden min-w-0 flex-1 justify-end lg:flex">
          {search ? <div className="w-full max-w-md">{search}</div> : null}
        </div>
        <div className="flex-1 lg:hidden" />

        <div className="flex shrink-0 items-center gap-1">
          {search ? <div className="hidden lg:contents">{actions}</div> : actions}
          <AppearanceMenu />
        </div>
      </div>

      {search ? (
        <div className="mx-auto flex max-w-[96rem] items-center gap-2 px-safe pt-1 pb-2.5 lg:hidden">
          <div className="min-w-0 flex-1">{search}</div>
          {actions}
        </div>
      ) : null}
    </header>
  );
}
