"use client";

import { Segmented } from "@/components/ui/segmented";
import { DataPage } from "@/features/champions/components/data/data-page";
import { ItemRow } from "@/features/champions/components/item-row";
import { itemsView } from "@/features/champions/state/data-lists";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { filterItems, type ItemKind } from "@/features/champions/utils/data-lists";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    page: {
      tabTitle: "Champions Items",
      heading: "Items in Pokémon Champions",
      noun: "items",
      search: "Search items",
      empty: "No items found",
    },
    kind: "Kind",
    all: "All",
    held: "Held",
    berries: "Berries",
    megaStones: "Mega Stones",
    usage: "% of tournament teams",
  },
  pt: {
    page: {
      tabTitle: "Itens do Champions",
      heading: "Itens no Pokémon Champions",
      noun: "itens",
      search: "Buscar itens",
      empty: "Nenhum item encontrado",
    },
    kind: "Categoria",
    all: "Todos",
    held: "Comuns",
    berries: "Berries",
    megaStones: "Mega Stones",
    usage: "% dos times de torneio",
  },
  ja: {
    page: {
      tabTitle: "チャンピオンズの持ち物",
      heading: "ポケモンチャンピオンズの持ち物",
      noun: "個の持ち物",
      search: "持ち物を検索",
      empty: "持ち物が見つかりません",
    },
    kind: "種類",
    all: "すべて",
    held: "道具",
    berries: "きのみ",
    megaStones: "メガストーン",
    usage: "大会チームでの使用率",
  },
});

export function ItemsView() {
  const t = useText(TEXT);
  const filters = itemsView.use();
  const kinds: { value: ItemKind; label: string }[] = [
    { value: "all", label: t.all },
    { value: "held", label: t.held },
    { value: "berries", label: t.berries },
    { value: "megaStones", label: t.megaStones },
  ];
  return (
    <DataPage
      text={t.page}
      search={filters.search}
      onSearch={(search) => itemsView.set({ search })}
      onReset={itemsView.reset}
      filters={
        <Segmented
          label={t.kind}
          options={kinds}
          value={filters.kind}
          onChange={(kind) => itemsView.set({ kind })}
          className="lg:max-w-lg"
        />
      }
      sort={<span className="text-xs text-muted-foreground">{t.usage}</span>}
      getItems={(data) => filterItems(data, filters)}
      renderItem={(item, data) => (
        <ItemRow
          item={item}
          share={(data.itemUsage.get(item.id)?.count ?? 0) / data.totals.teams}
          onSelect={() => openEntry("item", item.id)}
          className="glass-panel"
        />
      )}
      rowHeight={80}
      signature={JSON.stringify(filters)}
      scroll={itemsView.scroll}
    />
  );
}
