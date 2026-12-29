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
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    level: "Level",
    lv: "Lv.",
    stat: "Stat",
    nature: "Nature",
    neutral: "Neutral",
    total: "Total",
    note: "Min: 0 IVs, 0 EVs · Max: 31 IVs, 252 EVs. HP isn't affected by nature.",
    base: "Base stats",
    ranges: "Stat ranges",
    rangesHint: "Possible stat values at a given level, by nature.",
  },
  pt: {
    level: "Nível",
    lv: "Nv.",
    stat: "Atributo",
    nature: "Natureza",
    neutral: "Neutra",
    total: "Total",
    note: "Mín.: 0 IVs, 0 EVs · Máx.: 31 IVs, 252 EVs. A natureza não afeta o HP.",
    base: "Atributos base",
    ranges: "Faixa dos atributos",
    rangesHint: "Valores possíveis em cada nível, por natureza.",
  },
  ja: {
    level: "レベル",
    lv: "Lv.",
    stat: "能力",
    nature: "性格",
    neutral: "補正なし",
    total: "合計",
    note: "最小：個体値0、努力値0 · 最大：個体値31、努力値252。HPは性格の影響を受けません。",
    base: "種族値",
    ranges: "実数値の範囲",
    rangesHint: "レベルと性格ごとの、能力値の範囲。",
  },
});

function RangeCalculator({ stats }: { stats: Record<StatName, number> }) {
  const t = useText(TEXT);
  const labels = useText(STAT_LABELS);
  const [level, setLevel] = useState<number>(50);
  const total = {
    hindering: calcTotalStatRange(stats, level, "hindering"),
    neutral: calcTotalStatRange(stats, level, "neutral"),
    beneficial: calcTotalStatRange(stats, level, "beneficial"),
  };

  return (
    <div className="space-y-4">
      <Segmented
        label={t.level}
        size="sm"
        options={DISPLAY_LEVELS.map((option) => ({
          value: String(option),
          label: `${t.lv} ${option}`,
        }))}
        value={String(level)}
        onChange={(value) => setLevel(Number(value))}
        className="max-w-sm"
      />

      <div className="overflow-x-auto rounded-2xl ring-1 ring-border/60">
        <table className="w-full min-w-[22rem] text-sm">
          <thead>
            <tr className="bg-muted/60 text-left text-[11px] tracking-wide text-muted-foreground uppercase">
              <th className="sticky left-0 bg-muted px-3 py-2.5 font-semibold">{t.stat}</th>
              <th className="px-3 py-2.5 text-center font-semibold">
                {t.nature} <span className="text-destructive">−</span>
              </th>
              <th className="px-3 py-2.5 text-center font-semibold">{t.neutral}</th>
              <th className="px-3 py-2.5 text-center font-semibold">
                {t.nature} <span className="text-success">+</span>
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
                    {labels[stat]}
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
              <td className="sticky left-0 bg-muted px-3 py-2 font-sans">{t.total}</td>
              <td className="px-3 py-2 text-center">{formatStatRange(total.hindering)}</td>
              <td className="px-3 py-2 text-center">{formatStatRange(total.neutral)}</td>
              <td className="px-3 py-2 text-center">{formatStatRange(total.beneficial)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-muted-foreground">
        {t.note}
      </p>
    </div>
  );
}

export function StatsPanel({ summary }: { summary: PokemonSummary }) {
  const t = useText(TEXT);
  const colors = getPokemonTypeColors(summary.types);

  return (
    <div className="space-y-4">
      <PanelSection title={t.base}>
        <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <StatBars stats={summary.stats} bst={summary.bst} />
          <StatsRadar stats={summary.stats} colors={colors} />
        </div>
      </PanelSection>
      <PanelSection title={t.ranges} description={t.rangesHint}>
        <RangeCalculator stats={summary.stats} />
      </PanelSection>
    </div>
  );
}
