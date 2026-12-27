"use client";

import { Segmented } from "@/components/ui/segmented";
import type { ChampionsData, ChampionsItem } from "@/lib/data/champions";
import { DataPage } from "@/features/champions/components/data/data-page";
import { ItemSprite } from "@/features/champions/components/item-sprite";
import { itemsView } from "@/features/champions/state/data-lists";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { filterItems, type ItemKind } from "@/features/champions/utils/data-lists";
import { formatShare } from "@/features/champions/utils/format";

const KINDS: { value: ItemKind; label: string }[] = [
  { value: "all", label: "All" },
  { value: "held", label: "Held" },
  { value: "berries", label: "Berries" },
  { value: "megaStones", label: "Mega Stones" },
];

function ItemRow({ item, data }: { item: ChampionsItem; data: ChampionsData }) {
  const teams = data.itemUsage.get(item.id)?.count ?? 0;
  return (
    <button
      type="button"
      onClick={() => openEntry("item", item.id)}
      className="glass-panel flex size-full items-center gap-3 rounded-2xl px-3 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted">
        <ItemSprite item={item} className="size-8" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm font-bold">{item.name}</span>
          {teams > 0 ? (
            <span className="shrink-0 font-heading text-sm font-bold text-primary tabular-nums">
              {formatShare(teams / data.totals.teams)}
            </span>
          ) : null}
        </span>
        <span className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted-foreground">
          {item.description}
        </span>
      </span>
    </button>
  );
}

export function ItemsView() {
  const filters = itemsView.use();
  return (
    <DataPage
      title="Items"
      noun="items"
      search={filters.search}
      onSearch={(search) => itemsView.set({ search })}
      onReset={itemsView.reset}
      filters={
        <Segmented
          label="Kind"
          options={KINDS}
          value={filters.kind}
          onChange={(kind) => itemsView.set({ kind })}
          className="lg:max-w-lg"
        />
      }
      sort={<span className="text-xs text-muted-foreground">% of tournament teams</span>}
      getItems={(data) => filterItems(data, filters)}
      renderItem={(item, data) => <ItemRow item={item} data={data} />}
      rowHeight={80}
      signature={JSON.stringify(filters)}
      scroll={itemsView.scroll}
    />
  );
}
