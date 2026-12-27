"use client";

import { Segmented } from "@/components/ui/segmented";
import { DataPage } from "@/features/champions/components/data/data-page";
import { MoveRow } from "@/features/champions/components/move-row";
import { SortSelect } from "@/features/champions/components/sort-select";
import { movesView } from "@/features/champions/state/data-lists";
import { filterMoves, type MoveSort } from "@/features/champions/utils/data-lists";
import { CATEGORY_OPTIONS } from "@/features/pokemon/components/damage-class";
import { QuickTypes } from "@/features/pokemon/components/filters/quick-types";

const SORTS: { value: MoveSort; label: string }[] = [
  { value: "usage", label: "Most used" },
  { value: "power", label: "Power" },
  { value: "name", label: "Name" },
];

export function MovesView() {
  const filters = movesView.use();
  return (
    <DataPage
      title="Moves"
      noun="moves"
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
            label="Category"
            options={CATEGORY_OPTIONS}
            value={filters.category}
            onChange={(category) => movesView.set({ category })}
            className="lg:max-w-md"
          />
        </div>
      }
      sort={
        <SortSelect
          options={SORTS}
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
