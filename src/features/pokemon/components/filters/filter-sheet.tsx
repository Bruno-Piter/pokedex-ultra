"use client";

import { RotateCcw } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Sheet, SheetClose } from "@/components/ui/sheet";
import { resetCatalogFilters } from "@/features/pokemon/state/catalog-view-store";
import { countActiveFilters, type FilterState } from "@/features/pokemon/utils/catalog-filters";
import { FILTER_SUMMARY, FilterPanel } from "@/features/pokemon/components/filters/filter-panel";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    title: "Filters",
    reset: "Reset",
    show: "Show",
    results: (count: number) => (count === 1 ? "result" : "results"),
  },
  pt: {
    title: "Filtros",
    reset: "Limpar",
    show: "Mostrar",
    results: (count) => (count === 1 ? "resultado" : "resultados"),
  },
  ja: {
    title: "絞り込み",
    reset: "リセット",
    show: "表示する",
    results: () => "件",
  },
});

type FilterSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: FilterState;
  moveNames: string[];
  resultCount: number;
};

/** Filters on phones and tablets. */
export function FilterSheet({
  open,
  onOpenChange,
  filters,
  moveNames,
  resultCount,
}: FilterSheetProps) {
  const t = useText(TEXT);
  const summary = useText(FILTER_SUMMARY);
  const active = countActiveFilters(filters);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={t.title}
      description={summary(active)}
      footer={
        <>
          <button
            type="button"
            onClick={() => resetCatalogFilters()}
            disabled={active === 0}
            className="flex h-12 items-center gap-2 rounded-2xl border border-border px-4 text-sm font-semibold transition-colors hover:bg-muted disabled:opacity-40"
          >
            <RotateCcw className="size-4" />
            {t.reset}
          </button>
          <SheetClose className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-[0.98]">
            <span>
              {t.show} <AnimatedNumber value={resultCount} className="tabular-nums" />{" "}
              {t.results(resultCount)}
            </span>
          </SheetClose>
        </>
      }
    >
      <FilterPanel filters={filters} moveNames={moveNames} />
    </Sheet>
  );
}
