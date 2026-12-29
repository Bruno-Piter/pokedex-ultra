"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, Heart, LayoutGrid, Rows3, X } from "lucide-react";
import type { ReactNode } from "react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Segmented, type SegmentedOption } from "@/components/ui/segmented";
import { type CatalogLayout } from "@/features/pokemon/state/catalog-layout";
import {
  resetCatalogFilters,
  setCatalogFilters,
} from "@/features/pokemon/state/catalog-view-store";
import {
  hasActiveFilters,
  isSortActive,
  type FilterState,
} from "@/features/pokemon/utils/catalog-filters";
import {
  GENERATION_RANGES,
  getGenerationLabel,
  getRegionName,
  getTypeColor,
  titleCase,
} from "@/features/pokemon/utils/format";
import { STAT_SHORT_LABELS } from "@/features/pokemon/utils/stats-calculator";
import { TYPE_NAMES } from "@/features/pokemon/utils/type-names";
import { defineText, type Language } from "@/lib/i18n/language";
import { useFormat, useLanguage, useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    sorts: { id: "Number", name: "Name", height: "Height", weight: "Weight" },
    average: (stats: string) => `Avg ${stats}`,
    remove: (filter: string) => `Remove filter: ${filter}`,
    of: "of",
    pokemon: "Pokémon",
    clearAll: "Clear all",
    view: "View",
    cards: "Cards",
    table: "Stats table",
    favorites: "Favorites",
    search: "search",
    knows: (move: string) => `Knows ${move}`,
    formsHidden: "Forms hidden",
    sort: "sort",
  },
  pt: {
    sorts: { id: "Número", name: "Nome", height: "Altura", weight: "Peso" },
    average: (stats) => `Média ${stats}`,
    remove: (filter) => `Remover filtro: ${filter}`,
    of: "de",
    pokemon: "Pokémon",
    clearAll: "Limpar tudo",
    view: "Exibição",
    cards: "Cards",
    table: "Tabela de atributos",
    favorites: "Favoritos",
    search: "busca",
    knows: (move) => `Aprende ${move}`,
    formsHidden: "Formas ocultas",
    sort: "ordem",
  },
  ja: {
    sorts: { id: "番号", name: "名前", height: "高さ", weight: "重さ" },
    average: (stats) => `平均 ${stats}`,
    remove: (filter) => `条件を外す：${filter}`,
    of: "/",
    pokemon: "匹",
    clearAll: "すべて消す",
    view: "表示",
    cards: "カード",
    table: "能力の表",
    favorites: "お気に入り",
    search: "検索",
    knows: (move) => `${move}を覚える`,
    formsHidden: "別のすがたは非表示",
    sort: "並び順",
  },
});

function describeSort(filters: FilterState, language: Language): string {
  const t = TEXT[language];
  const statLabels = STAT_SHORT_LABELS[language];
  if (filters.sort !== "stats") return t.sorts[filters.sort];
  if (filters.sortStats.length === 0) return statLabels.bst;
  if (filters.sortStats.length === 1) return statLabels[filters.sortStats[0]];
  return t.average(filters.sortStats.map((stat) => statLabels[stat]).join(" + "));
}

function Chip({
  children,
  onRemove,
  color,
  label,
}: {
  children: ReactNode;
  onRemove: () => void;
  color?: string;
  label: string;
}) {
  const t = useText(TEXT);
  return (
    <motion.button
      layout
      type="button"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: "spring", stiffness: 500, damping: 32 }}
      onClick={onRemove}
      aria-label={t.remove(label)}
      className="group inline-flex h-8 items-center gap-1.5 rounded-full border border-border/70 bg-card/80 pr-1.5 pl-3 text-xs font-medium shadow-sm transition-colors hover:border-destructive/50 hover:bg-destructive/10"
    >
      {color ? (
        <span className="size-2 rounded-full" style={{ backgroundColor: color }} />
      ) : null}
      {children}
      <span className="flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors group-hover:bg-destructive/15 group-hover:text-destructive">
        <X className="size-3" />
      </span>
    </motion.button>
  );
}

type ResultsBarProps = {
  count: number;
  total: number;
  filters: FilterState;
  moveLabel: (slug: string) => string;
  layout: CatalogLayout;
  onLayoutChange: (layout: CatalogLayout) => void;
};

export function ResultsBar({
  count,
  total,
  filters,
  moveLabel,
  layout,
  onLayoutChange,
}: ResultsBarProps) {
  const [language] = useLanguage();
  const t = TEXT[language];
  const typeNames = TYPE_NAMES[language];
  const { number } = useFormat();
  const layoutOptions: SegmentedOption<CatalogLayout>[] = [
    { value: "cards", label: <LayoutGrid className="size-4" />, ariaLabel: t.cards },
    { value: "table", label: <Rows3 className="size-4" />, ariaLabel: t.table },
  ];
  const active = hasActiveFilters(filters);
  const generation = GENERATION_RANGES.find((range) => range.gen === filters.generation);
  const search = filters.search.trim();
  const SortIcon = filters.direction === "asc" ? ArrowUp : ArrowDown;

  return (
    <div className="mb-3 space-y-2.5">
      <div className="flex items-center gap-3 px-1">
        <p className="mr-auto text-sm text-muted-foreground" aria-live="polite">
          <AnimatedNumber value={count} className="font-heading text-2xl font-extrabold text-foreground tabular-nums" />{" "}
          {active ? (
            <>
              {t.of} <span className="tabular-nums">{number(total)}</span>
              <span className="max-[379px]:sr-only"> {t.pokemon}</span>
            </>
          ) : (
            t.pokemon
          )}
        </p>
        <AnimatePresence>
          {active ? (
            <motion.button
              type="button"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              onClick={() => resetCatalogFilters({ everything: true })}
              className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
            >
              {t.clearAll}
            </motion.button>
          ) : null}
        </AnimatePresence>
        <Segmented
          label={t.view}
          size="sm"
          options={layoutOptions}
          value={layout}
          onChange={onLayoutChange}
          className="w-[5.5rem]"
        />
      </div>

      <AnimatePresence initial={false}>
        {active ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <motion.div layout className="flex flex-wrap gap-1.5 px-1 pb-1">
              <AnimatePresence mode="popLayout">
                {filters.favorites ? (
                  <Chip
                    key="favorites"
                    label={t.favorites}
                    onRemove={() => setCatalogFilters({ favorites: false })}
                  >
                    <Heart className="size-3 fill-[#f43f5e] text-[#f43f5e]" />
                    {t.favorites}
                  </Chip>
                ) : null}
                {search ? (
                  <Chip key="search" label={t.search} onRemove={() => setCatalogFilters({ search: "" })}>
                    “{search}”
                  </Chip>
                ) : null}
                {filters.types.map((type) => (
                  <Chip
                    key={`type-${type}`}
                    label={typeNames[type]}
                    color={getTypeColor(type)}
                    onRemove={() =>
                      setCatalogFilters((f) => ({ ...f, types: f.types.filter((other) => other !== type) }))
                    }
                  >
                    {typeNames[type]}
                  </Chip>
                ))}
                {generation ? (
                  <Chip
                    key="generation"
                    label={getGenerationLabel(generation.gen, language)}
                    onRemove={() => setCatalogFilters({ generation: null })}
                  >
                    {getGenerationLabel(generation.gen, language, true)} ·{" "}
                    {getRegionName(generation.region, language)}
                  </Chip>
                ) : null}
                {filters.moves.map((move) => (
                  <Chip
                    key={`move-${move}`}
                    label={moveLabel(move)}
                    onRemove={() =>
                      setCatalogFilters((f) => ({ ...f, moves: f.moves.filter((m) => m !== move) }))
                    }
                  >
                    {t.knows(moveLabel(move) || titleCase(move))}
                  </Chip>
                ))}
                {!filters.showForms ? (
                  <Chip key="forms" label={t.formsHidden} onRemove={() => setCatalogFilters({ showForms: true })}>
                    {t.formsHidden}
                  </Chip>
                ) : null}
                {isSortActive(filters) ? (
                  <Chip
                    key="sort"
                    label={t.sort}
                    onRemove={() =>
                      setCatalogFilters({ sort: "id", sortStats: [], direction: "asc" })
                    }
                  >
                    <SortIcon className="size-3" />
                    {describeSort(filters, language)}
                  </Chip>
                ) : null}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
