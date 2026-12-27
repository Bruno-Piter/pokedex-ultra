"use client";

import { useState } from "react";
import { Segmented } from "@/components/ui/segmented";
import type { StatName } from "@/features/pokemon/types";
import type { PokemonSummary } from "@/features/pokemon/hooks/use-pokemon-detail";
import { PanelSection } from "@/features/pokemon/components/detail/panel-section";
import { StatsRadar } from "@/features/pokemon/components/detail/stats-radar";
import { StatBars } from "@/features/pokemon/components/stat-bars";
import { getPokemonTypeColors } from "@/features/pokemon/utils/format";
import {
  calcStatRange,
  calcTotalStatRange,
  DISPLAY_LEVELS,
  formatStatRange,
  STAT_LABELS,
  STAT_ORDER,
} from "@/features/pokemon/utils/stats-calculator";
import { cn } from "@/lib/utils";

const LEVEL_OPTIONS = DISPLAY_LEVELS.map((level) => ({
  value: String(level),
  label: `Lv. ${level}`,
}));

function RangeCalculator({ stats }: { stats: Record<StatName, number> }) {
  const [level, setLevel] = useState<number>(50);
  const total = {
    hindering: calcTotalStatRange(stats, level, "hindering"),
    neutral: calcTotalStatRange(stats, level, "neutral"),
    beneficial: calcTotalStatRange(stats, level, "beneficial"),
  };

  return (
    <div className="space-y-4">
      <Segmented
        label="Level"
        size="sm"
        options={LEVEL_OPTIONS}
        value={String(level)}
        onChange={(value) => setLevel(Number(value))}
        className="max-w-sm"
      />

      <div className="overflow-x-auto rounded-2xl ring-1 ring-border/60">
        <table className="w-full min-w-[22rem] text-sm">
          <thead>
            <tr className="bg-muted/60 text-left text-[11px] tracking-wide text-muted-foreground uppercase">
              <th className="sticky left-0 bg-muted px-3 py-2.5 font-semibold">Stat</th>
              <th className="px-3 py-2.5 text-center font-semibold">
                Nature <span className="text-destructive">−</span>
              </th>
              <th className="px-3 py-2.5 text-center font-semibold">Neutral</th>
              <th className="px-3 py-2.5 text-center font-semibold">
                Nature <span className="text-success">+</span>
              </th>
            </tr>
          </thead>
          <tbody className="font-heading tabular-nums">
            {STAT_ORDER.map((stat) => {
              const base = stats[stat] ?? 0;
              const isHp = stat === "hp";
              return (
                <tr key={stat} className="border-t border-border/40">
                  <td className="sticky left-0 bg-card px-3 py-2 font-sans font-medium">
                    {STAT_LABELS[stat]}
                  </td>
                  {isHp ? (
                    <td colSpan={3} className="px-3 py-2 text-center">
                      {formatStatRange(calcStatRange(base, level, "neutral", true))}
                    </td>
                  ) : (
                    (["hindering", "neutral", "beneficial"] as const).map((nature) => (
                      <td
                        key={nature}
                        className={cn(
                          "px-3 py-2 text-center",
                          nature === "beneficial" && "text-success",
                          nature === "hindering" && "text-muted-foreground",
                        )}
                      >
                        {formatStatRange(calcStatRange(base, level, nature, false))}
                      </td>
                    ))
                  )}
                </tr>
              );
            })}
            <tr className="border-t border-border/60 bg-muted/30 font-semibold">
              <td className="sticky left-0 bg-muted px-3 py-2 font-sans">Total</td>
              <td className="px-3 py-2 text-center">{formatStatRange(total.hindering)}</td>
              <td className="px-3 py-2 text-center">{formatStatRange(total.neutral)}</td>
              <td className="px-3 py-2 text-center">{formatStatRange(total.beneficial)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-muted-foreground">
        Min: 0 IVs, 0 EVs · Max: 31 IVs, 252 EVs. HP isn&apos;t affected by nature.
      </p>
    </div>
  );
}

export function StatsPanel({ summary }: { summary: PokemonSummary }) {
  const colors = getPokemonTypeColors(summary.types);

  return (
    <div className="space-y-4">
      <PanelSection title="Base stats">
        <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <StatBars stats={summary.stats} bst={summary.bst} />
          <StatsRadar stats={summary.stats} colors={colors} />
        </div>
      </PanelSection>
      <PanelSection title="Stat ranges" description="Possible stat values at a given level, by nature.">
        <RangeCalculator stats={summary.stats} />
      </PanelSection>
    </div>
  );
}
