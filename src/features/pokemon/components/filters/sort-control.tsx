"use client";

import { motion } from "framer-motion";
import { ArrowDownWideNarrow, ArrowUpNarrowWide } from "lucide-react";
import { Segmented } from "@/components/ui/segmented";
import type { StatFilterStat } from "@/features/pokemon/types";
import type { FilterState, SortField } from "@/features/pokemon/utils/catalog-filters";
import {
  LIST_STAT_COLUMNS,
  STAT_COLORS,
  STAT_SHORT_LABELS,
} from "@/features/pokemon/utils/stats-calculator";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    fields: { id: "No.", name: "Name", height: "Height", weight: "Weight", stats: "Stats" },
    sortBy: "Sort by",
    order: "Order",
    highToLow: "High → Low",
    lowToHigh: "Low → High",
    reverse: (order: string) => `Order: ${order}. Click to reverse.`,
    byAverage: "Sorting by the average of the selected stats.",
    pickMore: "Pick more stats to sort by their average.",
    byTotal: "No stat picked: sorting by base stat total (BST).",
  },
  pt: {
    fields: { id: "Nº", name: "Nome", height: "Altura", weight: "Peso", stats: "Atrib." },
    sortBy: "Ordenar por",
    order: "Ordem",
    highToLow: "Maior → Menor",
    lowToHigh: "Menor → Maior",
    reverse: (order) => `Ordem: ${order}. Clique para inverter.`,
    byAverage: "Ordenando pela média dos atributos escolhidos.",
    pickMore: "Escolha mais atributos para ordenar pela média deles.",
    byTotal: "Nenhum atributo escolhido: ordenando pelo total.",
  },
  ja: {
    fields: { id: "番号", name: "名前", height: "高さ", weight: "重さ", stats: "能力" },
    sortBy: "並べ方",
    order: "順序",
    highToLow: "高い → 低い",
    lowToHigh: "低い → 高い",
    reverse: (order) => `順序：${order}。クリックで逆にします。`,
    byAverage: "選んだ能力の平均で並べています。",
    pickMore: "能力をいくつか選ぶと、その平均で並べます。",
    byTotal: "能力を選んでいないので、種族値の合計で並べています。",
  },
});

const SORT_FIELDS: SortField[] = ["id", "name", "height", "weight", "stats"];

type SortControlProps = {
  filters: FilterState;
  onChange: (next: Partial<FilterState>) => void;
};

export function SortControl({ filters, onChange }: SortControlProps) {
  const t = useText(TEXT);
  const statLabels = useText(STAT_SHORT_LABELS);
  const descending = filters.direction === "desc";
  const directionLabel =
    filters.sort === "name"
      ? descending
        ? "Z → A"
        : "A → Z"
      : descending
        ? t.highToLow
        : t.lowToHigh;

  const toggleStat = (stat: StatFilterStat) => {
    const next = filters.sortStats.includes(stat)
      ? filters.sortStats.filter((s) => s !== stat)
      : [...filters.sortStats, stat];
    onChange({ sortStats: next });
  };

  return (
    <div className="space-y-2.5">
      <Segmented
        label={t.sortBy}
        options={SORT_FIELDS.map((value) => ({ value, label: t.fields[value] }))}
        value={filters.sort}
        onChange={(sort) =>
          onChange({
            sort,
            // Stats read best from the top performers down.
            direction: sort === "stats" && filters.sort !== "stats" ? "desc" : filters.direction,
          })
        }
      />

      <button
        type="button"
        onClick={() => onChange({ direction: descending ? "asc" : "desc" })}
        className="flex h-10 w-full items-center justify-between rounded-xl border border-border/70 bg-background/50 px-3 text-sm font-medium transition-colors hover:bg-muted/60"
        aria-label={t.reverse(directionLabel)}
      >
        <span className="text-muted-foreground">{t.order}</span>
        <span className="flex items-center gap-2">
          {directionLabel}
          <motion.span
            key={filters.direction}
            initial={{ rotate: -180, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
            className="flex text-primary"
          >
            {descending ? (
              <ArrowDownWideNarrow className="size-4" />
            ) : (
              <ArrowUpNarrowWide className="size-4" />
            )}
          </motion.span>
        </span>
      </button>

      {filters.sort === "stats" ? (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="overflow-hidden"
        >
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {LIST_STAT_COLUMNS.map((stat) => {
              const active = filters.sortStats.includes(stat);
              const color = STAT_COLORS[stat];
              return (
                <motion.button
                  key={stat}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => toggleStat(stat)}
                  aria-pressed={active}
                  className={cn(
                    "h-8 rounded-full border px-3 text-xs font-semibold transition-colors",
                    active
                      ? "border-transparent text-black"
                      : "border-border/70 text-muted-foreground hover:text-foreground",
                  )}
                  style={
                    active
                      ? { backgroundColor: color, boxShadow: `0 4px 14px -4px ${color}` }
                      : undefined
                  }
                >
                  {statLabels[stat]}
                </motion.button>
              );
            })}
          </div>
          <p className="pt-2 text-[11px] text-muted-foreground">
            {filters.sortStats.length > 1
              ? t.byAverage
              : filters.sortStats.length === 1
                ? t.pickMore
                : t.byTotal}
          </p>
        </motion.div>
      ) : null}
    </div>
  );
}
