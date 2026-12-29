"use client";

import { Segmented } from "@/components/ui/segmented";
import { DataPage } from "@/features/champions/components/data/data-page";
import { MoveRow } from "@/features/champions/components/move-row";
import { SortSelect } from "@/features/champions/components/sort-select";
import { movesView } from "@/features/champions/state/data-lists";
import { filterMoves, type MoveSort } from "@/features/champions/utils/data-lists";
import { useCategoryOptions } from "@/features/pokemon/components/damage-class";
import { QuickTypes } from "@/features/pokemon/components/filters/quick-types";
import { TargetFilter } from "@/features/pokemon/components/filters/target-filter";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    page: {
      tabTitle: "Champions Moves",
      heading: "Moves in Pokémon Champions",
      noun: "moves",
      search: "Search moves",
      empty: "No moves found",
    },
    category: "Category",
    mostUsed: "Most used",
    power: "Power",
    name: "Name",
  },
  pt: {
    page: {
      tabTitle: "Golpes do Champions",
      heading: "Golpes no Pokémon Champions",
      noun: "golpes",
      search: "Buscar golpes",
      empty: "Nenhum golpe encontrado",
    },
    category: "Categoria",
    mostUsed: "Mais usados",
    power: "Poder",
    name: "Nome",
  },
  ja: {
    page: {
      tabTitle: "チャンピオンズの技",
      heading: "ポケモンチャンピオンズの技",
      noun: "個の技",
      search: "技を検索",
      empty: "技が見つかりません",
    },
    category: "分類",
    mostUsed: "使用率",
    power: "威力",
    name: "名前",
  },
});

export function MovesView() {
  const t = useText(TEXT);
  const categories = useCategoryOptions();
  const filters = movesView.use();
  const sorts: { value: MoveSort; label: string }[] = [
    { value: "usage", label: t.mostUsed },
    { value: "power", label: t.power },
    { value: "name", label: t.name },
  ];
  return (
    <DataPage
      text={t.page}
      search={filters.search}
      onSearch={(search) => movesView.set({ search })}
      onReset={movesView.reset}
      filters={
        <div className="space-y-2">
          <QuickTypes
            value={filters.types}
            onChange={(types) => movesView.set({ types })}
            max={1}
          />
          <Segmented
            label={t.category}
            options={categories}
            value={filters.category}
            onChange={(category) => movesView.set({ category })}
            className="lg:max-w-md"
          />
          <TargetFilter
            value={filters.target}
            onChange={(target) => movesView.set({ target })}
            className="-mx-(--page-x) px-(--page-x)"
          />
        </div>
      }
      sort={
        <SortSelect
          options={sorts}
          value={filters.sort}
          onChange={(sort) => movesView.set({ sort })}
        />
      }
      getItems={(data) => filterMoves(data, filters)}
      renderItem={(move) => <MoveRow move={move} className="glass-panel h-full rounded-2xl" />}
      rowHeight={68}
      signature={JSON.stringify(filters)}
      scroll={movesView.scroll}
    />
  );
}
