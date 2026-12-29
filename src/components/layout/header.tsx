"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { DexLights } from "@/components/brand/lens";
import { LensButton } from "@/components/brand/lens-button";
import { NavLink } from "@/components/layout/nav-link";
import { NAV_ITEMS } from "@/components/layout/navigation";
import { SettingsMenu } from "@/components/layout/settings-menu";
import { SlidingMarker } from "@/components/ui/sliding-marker";
import { useScrolledPast } from "@/hooks/use-window-scroll";
import { defineText } from "@/lib/i18n/language";
import { useLanguage, useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

type HeaderProps = {
  /** Search field: beside the links on desktop, on its own row on phones. */
  search?: ReactNode;
  /** Extra buttons shown before the settings. */
  actions?: ReactNode;
  /** Detail pages on phones: a back button instead of the name; the title shows up once the hero scrolls away. */
  page?: { title: string; onBack: () => void };
};

const TEXT = defineText({
  en: { main: "Main", back: "Back", home: "Pokédex Ultra — home" },
  pt: { main: "Principal", back: "Voltar", home: "Pokédex Ultra: início" },
  ja: { main: "メイン", back: "戻る", home: "Pokédex Ultra：ホーム" },
});

/** Scroll distance (px) after which a detail page's hero is mostly gone. */
const HERO_SCROLL = 300;

/** Publishes the header height as --header-h for sticky elements below it. */
function useHeaderHeightVar(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => {
      const { height } = element.getBoundingClientRect();
      document.documentElement.style.setProperty("--header-h", `${height}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
}

function DesktopNav() {
  const pathname = usePathname();
  const [language] = useLanguage();
  return (
    <nav aria-label={TEXT[language].main} className="hidden lg:block">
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
                  <SlidingMarker
                    bar="header"
                    className="rounded-xl bg-accent ring-1 ring-border ring-inset"
                  />
                ) : null}
                <span className="relative">{item.label[language]}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Header({ search, actions, page }: HeaderProps) {
  const t = useText(TEXT);
  const ref = useRef<HTMLElement>(null);
  const pastHero = useScrolledPast(HERO_SCROLL);
  useHeaderHeightVar(ref);

  return (
    <header
      ref={ref}
      style={{ viewTransitionName: "site-header" }}
      className="shell-top sticky top-0 z-40 pt-safe"
    >
      {page ? (
        <div className="flex h-14 items-center gap-2 px-safe lg:hidden">
          <button
            type="button"
            onClick={page.onBack}
            aria-label={t.back}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-90"
          >
            <ArrowLeft className="size-5" />
          </button>
          <p
            aria-hidden
            className={cn(
              "min-w-0 flex-1 truncate text-center font-heading text-base font-bold transition-[opacity,translate] duration-300",
              !pastHero && "translate-y-2 opacity-0",
            )}
          >
            {page.title}
          </p>
          <span className="flex min-w-10 items-center gap-2">
            <DexLights />
            <LensButton />
          </span>
        </div>
      ) : null}

      <div
        className={cn(
          "mx-auto flex h-14 max-w-[96rem] items-center gap-2 px-safe lg:h-16 lg:gap-5",
          page && "max-lg:hidden",
        )}
      >
        <div className="brand shrink-0 pr-1">
          <LensButton />
          <NavLink
            item={NAV_ITEMS[0]}
            className="brand-name rounded-md font-heading text-[1.05rem] font-extrabold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring sm:text-lg"
            aria-label={t.home}
          >
            Pokédex <span className="text-(--shell-accent)">Ultra</span>
          </NavLink>
          <DexLights />
        </div>

        <DesktopNav />

        <div className="hidden min-w-0 flex-1 justify-end lg:flex">
          {search ? <div className="w-full max-w-md">{search}</div> : null}
        </div>
        <div className="flex-1 lg:hidden" />

        <div className="shell-actions flex shrink-0 items-center gap-1">
          {search ? <div className="hidden lg:contents">{actions}</div> : actions}
          <SettingsMenu />
        </div>
      </div>

      {search ? (
        <div className="mx-auto flex max-w-[96rem] items-center gap-2 px-safe pt-1 pb-2.5 lg:hidden">
          <div className="min-w-0 flex-1">{search}</div>
          {actions}
        </div>
      ) : null}
      <span aria-hidden className="shell-lip" />
    </header>
  );
}
