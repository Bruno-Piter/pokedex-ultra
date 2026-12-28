"use client";

import { useId, useRef, type ComponentType } from "react";
import { SlidingMarker } from "@/components/ui/sliding-marker";
import type { Localized } from "@/lib/i18n/language";
import { useLanguage } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

export type TabItem<T extends string> = {
  id: T;
  label: Localized<string>;
  icon: ComponentType<{ className?: string }>;
};

type TabBarProps<T extends string> = {
  tabs: readonly TabItem<T>[];
  value: T;
  onChange: (tab: T) => void;
  label: string;
  /** Id of the element showing the selected tab; tabs are `<panelId>-tab-<id>`. */
  panelId: string;
};

export const TAB_BAR_CLASS =
  "grid auto-cols-fr grid-flow-col gap-0.5 rounded-2xl border border-border bg-card/85 p-1 shadow-lg shadow-black/5 backdrop-blur-xl";

export function tabClass(active: boolean) {
  return cn(
    "relative flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-[11px] leading-none font-semibold tracking-tight transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-11 sm:flex-row sm:gap-2 sm:text-sm sm:tracking-normal",
    active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
  );
}

/** Highlight of the active tab; `bar` is shared by the tabs of one bar. */
export function TabPill({ bar }: { bar: string }) {
  return (
    <SlidingMarker
      bar={bar}
      className="rounded-xl bg-primary shadow-md shadow-primary/30"
    />
  );
}

/** Accessible tabs with a sliding highlight (arrow keys, Home and End work). */
export function TabBar<T extends string>({ tabs, value, onChange, label, panelId }: TabBarProps<T>) {
  const bar = useId();
  const [language] = useLanguage();
  const refs = useRef(new Map<T, HTMLButtonElement>());

  const onKeyDown = (event: React.KeyboardEvent) => {
    const index = tabs.findIndex((tab) => tab.id === value);
    const target = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = tabs[target].id;
    onChange(next);
    refs.current.get(next)?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={TAB_BAR_CLASS}
    >
      {tabs.map(({ id, label: text, icon: Icon }) => {
        const active = id === value;
        return (
          <button
            key={id}
            ref={(node) => {
              if (node) refs.current.set(id, node);
              else refs.current.delete(id);
            }}
            type="button"
            role="tab"
            id={`${panelId}-tab-${id}`}
            aria-selected={active}
            aria-controls={panelId}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(id)}
            className={tabClass(active)}
          >
            {active ? <TabPill bar={bar} /> : null}
            <Icon className="relative size-4" />
            <span className="relative">{text[language]}</span>
          </button>
        );
      })}
    </div>
  );
}
