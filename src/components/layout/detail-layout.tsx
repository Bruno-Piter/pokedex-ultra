"use client";

import { motion } from "framer-motion";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { TabBar, type TabItem } from "@/components/ui/tab-bar";

type DetailLayoutProps<T extends string> = {
  /** Type colors, available below as --t1 and --t2. */
  colors: [string, string];
  /** Row above the content, desktop only (phones have the header's back button). */
  toolbar: ReactNode;
  hero: ReactNode;
  /** Between the hero and the tabs. */
  intro?: ReactNode;
  tabs: readonly TabItem<T>[];
  tab: T;
  onTabChange: (tab: T) => void;
  tabsLabel: string;
  children: ReactNode;
};

const PANEL_ID = "detail-panel";

/**
 * Detail page frame. Phones: the hero fills the top of the screen and the
 * content slides over it as a sheet. Desktop: the hero stays beside the content.
 */
export function DetailLayout<T extends string>({
  colors,
  toolbar,
  hero,
  intro,
  tabs,
  tab,
  onTabChange,
  tabsLabel,
  children,
}: DetailLayoutProps<T>) {
  const tabsRef = useRef<HTMLDivElement>(null);

  const changeTab = (next: T) => {
    onTabChange(next);
    // Bring the new content into view when switching from deep inside a long
    // tab, or while the tabs still sit low on the screen, below the hero.
    const bar = tabsRef.current;
    if (!bar) return;
    const headerHeight =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
    const anchor = bar.previousElementSibling ?? bar;
    const top = anchor.getBoundingClientRect().bottom + window.scrollY - headerHeight;
    if (window.scrollY > top || bar.getBoundingClientRect().top > window.innerHeight * 0.45) {
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <main
      className="mx-auto w-full max-w-[88rem] lg:px-safe lg:pt-5 lg:pb-[calc(3.5rem+var(--dock-h))]"
      style={{ "--t1": colors[0], "--t2": colors[1] } as CSSProperties}
    >
      <div className="mb-4 hidden items-center justify-between gap-3 lg:flex">{toolbar}</div>

      <div className="lg:grid lg:grid-cols-[25rem_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className="lg:sticky lg:top-[calc(var(--header-h,4rem)+1.25rem)]">{hero}</div>

        <div className="detail-sheet relative z-10 -mt-7 min-w-0 rounded-t-4xl px-safe pt-4 pb-dock lg:mt-0 lg:rounded-none lg:p-0">
          <div className="mx-auto max-w-3xl space-y-3 lg:max-w-none">{intro}</div>
          <div
            ref={tabsRef}
            className="sticky top-[var(--header-h,3.5rem)] z-30 mx-auto max-w-3xl py-3 lg:max-w-none"
          >
            <TabBar
              tabs={tabs}
              value={tab}
              onChange={changeTab}
              label={tabsLabel}
              panelId={PANEL_ID}
            />
          </div>

          <div
            id={PANEL_ID}
            role="tabpanel"
            aria-labelledby={`${PANEL_ID}-tab-${tab}`}
            className="mx-auto max-w-3xl lg:max-w-none"
          >
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </div>
        </div>
      </div>
    </main>
  );
}
