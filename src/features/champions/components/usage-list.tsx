"use client";

import { ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    empty: "Not enough data yet.",
    less: "Show less",
    all: (count: number) => `Show all ${count}`,
  },
  pt: {
    empty: "Ainda não há dados suficientes.",
    less: "Mostrar menos",
    all: (count) => `Mostrar todos (${count})`,
  },
  ja: {
    empty: "データがまだ足りません。",
    less: "閉じる",
    all: (count) => `${count}件すべて表示`,
  },
});

export type UsageRow = {
  key: string;
  icon?: ReactNode;
  label: ReactNode;
  detail?: ReactNode;
  share: number;
  /** Bar color; the theme's primary by default. */
  color?: string;
  onSelect?: () => void;
};

type UsageListProps = {
  rows: readonly UsageRow[];
  /** Rows shown before "Show all". */
  initial?: number;
  empty?: string;
};

/** "Most common" list: name, share of teams and a bar. */
export function UsageList({ rows, initial = 6, empty }: UsageListProps) {
  const t = useText(TEXT);
  const format = useFormat();
  const [expanded, setExpanded] = useState(false);
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{empty ?? t.empty}</p>;

  const visible = expanded ? rows : rows.slice(0, initial);
  return (
    <div>
      <ul className="space-y-1">
        {visible.map((row, index) => {
          const content = (
            <>
              <span className="flex items-center gap-2.5">
                {row.icon}
                <span className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-sm font-semibold">{row.label}</span>
                  {row.detail ? (
                    <span className="block truncate text-xs text-muted-foreground">{row.detail}</span>
                  ) : null}
                </span>
                <span className="font-heading text-sm font-bold tabular-nums">
                  {format.share(row.share)}
                </span>
              </span>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted">
                <motion.span
                  className="block h-full rounded-full"
                  style={{ background: row.color ?? "var(--primary)" }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, row.share * 100)}%` }}
                  transition={{
                    delay: Math.min(index, 8) * 0.04,
                    duration: 0.7,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                />
              </span>
            </>
          );
          const className = "block w-full rounded-xl px-2 py-2";
          return (
            <li key={row.key}>
              {row.onSelect ? (
                <button
                  type="button"
                  onClick={row.onSelect}
                  className={cn(
                    className,
                    "transition-colors outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring",
                  )}
                >
                  {content}
                </button>
              ) : (
                <div className={className}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
      {rows.length > initial ? (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="mt-1 flex h-9 w-full items-center justify-center gap-1 rounded-xl text-xs font-bold text-primary transition-colors hover:bg-primary/10"
        >
          {expanded ? t.less : t.all(rows.length)}
          <ChevronDown className={cn("size-3.5 transition-transform", expanded && "rotate-180")} />
        </button>
      ) : null}
    </div>
  );
}
