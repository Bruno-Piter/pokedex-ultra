"use client";

import { useEffect, useRef } from "react";
import { TargetIcon } from "@/features/pokemon/components/target-icon";
import {
  TARGET_GROUP_LABELS,
  TARGET_GROUPS,
  type TargetFilter as Target,
} from "@/features/pokemon/utils/move-targets";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: { label: "Who the move hits" },
  pt: { label: "Quem o golpe atinge" },
  ja: { label: "技の対象" },
});

const OPTIONS: readonly Target[] = ["all", ...TARGET_GROUPS];

type TargetFilterProps = {
  value: Target;
  onChange: (target: Target) => void;
  /** Negative margins and padding that take the row to the edges of its box. */
  className?: string;
};

/** Finds moves by who they hit: a row of chips that scrolls sideways on phones. */
export function TargetFilter({ value, onChange, className }: TargetFilterProps) {
  const t = useText(TEXT);
  const labels = useText(TARGET_GROUP_LABELS);

  // The chosen one may be past the edge, also when coming back to a filtered list.
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chosen = row.current?.querySelector<HTMLElement>("[aria-checked=true]");
    if (!row.current || !chosen) return;
    row.current.scrollLeft = chosen.offsetLeft - (row.current.clientWidth - chosen.offsetWidth) / 2;
  }, [value]);

  return (
    <div
      ref={row}
      role="radiogroup"
      aria-label={t.label}
      className={cn("no-scrollbar relative flex gap-1.5 overflow-x-auto py-1 lg:flex-wrap lg:overflow-visible", className)}
    >
      {OPTIONS.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            // A second tap on the chosen one takes the filter off.
            onClick={() => onChange(active ? "all" : option)}
            className={cn(
              "flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-[background-color,border-color,color,scale] outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card/80 text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {option === "all" ? null : <TargetIcon group={option} className="-ml-1 size-4" />}
            {labels[option]}
          </button>
        );
      })}
    </div>
  );
}
