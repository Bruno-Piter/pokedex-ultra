"use client";

import { motion } from "framer-motion";
import { AnimatedNumber } from "@/components/ui/animated-number";
import type { StatName } from "@/features/pokemon/types";
import {
  getStatTier,
  getStatValueColor,
  STAT_LABELS,
  STAT_ORDER,
} from "@/features/pokemon/utils/stats-calculator";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: { total: "Total", elite: "Elite", strong: "Strong", average: "Average", developing: "Developing" },
  pt: { total: "Total", elite: "Elite", strong: "Forte", average: "Mediano", developing: "Em formação" },
  ja: { total: "合計", elite: "最高クラス", strong: "強い", average: "平均的", developing: "成長中" },
});

const GRID = "grid grid-cols-[4.75rem_2.5rem_minmax(0,1fr)] items-center gap-3";

/** Base stats as animated bars, colored by how good each value is. */
export function StatBars({ stats, bst }: { stats: Record<StatName, number>; bst: number }) {
  const t = useText(TEXT);
  const labels = useText(STAT_LABELS);
  return (
    <div className="space-y-2.5">
      {STAT_ORDER.map((stat, index) => {
        const value = stats[stat] ?? 0;
        const color = `var(--stat-bar-${getStatTier(value)})`;
        return (
          <div key={stat} className={GRID}>
            <span className="text-sm font-medium text-muted-foreground">{labels[stat]}</span>
            <AnimatedNumber
              value={value}
              from={0}
              duration={0.9}
              className="text-right font-heading text-[15px] font-bold tabular-nums"
            />
            <div className="h-3 overflow-hidden rounded-full bg-muted">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: `linear-gradient(90deg, color-mix(in oklab, ${color} 70%, var(--t1, ${color})), ${color})`,
                }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (value / 200) * 100)}%` }}
                transition={{ delay: 0.08 + index * 0.05, duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        );
      })}
      <div className={`${GRID} border-t border-border pt-2.5`}>
        <span className="text-sm font-bold">{t.total}</span>
        <AnimatedNumber
          value={bst}
          from={0}
          duration={1.1}
          className="text-right font-heading text-[15px] font-black tabular-nums"
        />
        <span className="text-xs font-semibold" style={{ color: getStatValueColor(bst, true) }}>
          {bst >= 600 ? t.elite : bst >= 500 ? t.strong : bst >= 400 ? t.average : t.developing}
        </span>
      </div>
    </div>
  );
}
