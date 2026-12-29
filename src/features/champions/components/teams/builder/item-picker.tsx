"use client";

import { X } from "lucide-react";
import { useMemo, useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { ItemRow } from "@/features/champions/components/item-row";
import { PickerSearch } from "@/features/champions/components/teams/picker-search";
import { getItemOptions } from "@/features/champions/utils/team-builder";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    title: (name: string) => `Item for ${name}`,
    description: "What its tournament teams bring comes first.",
    search: "Search items",
    none: "No item",
    empty: "No items found.",
  },
  pt: {
    title: (name) => `Item de ${name}`,
    description: "Primeiro, o que os times de torneio dele levam.",
    search: "Buscar itens",
    none: "Sem item",
    empty: "Nenhum item encontrado.",
  },
  ja: {
    title: (name) => `${name}の持ち物`,
    description: "大会チームでよく使われるものが先に出ます。",
    search: "持ち物を検索",
    none: "持ち物なし",
    empty: "持ち物が見つかりません。",
  },
});

type ItemPickerProps = {
  data: ChampionsData;
  pokemon: ChampionsPokemon;
  value: string | null;
  onPick: (id: string | null) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Bottom sheet to choose the item a Pokémon holds. */
export function ItemPicker({ data, pokemon, value, onPick, open, onOpenChange }: ItemPickerProps) {
  const t = useText(TEXT);
  const [search, setSearch] = useState("");
  const options = useMemo(() => getItemOptions(data, pokemon, search), [data, pokemon, search]);
  const pick = (id: string | null) => {
    onPick(id);
    onOpenChange(false);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) setSearch("");
      }}
      title={t.title(pokemon.name)}
      description={t.description}
    >
      <PickerSearch value={search} onChange={setSearch} label={t.search} />
      {value ? (
        <button
          type="button"
          onClick={() => pick(null)}
          className="mb-1 flex h-11 w-full items-center gap-2 rounded-2xl px-3 text-sm font-semibold text-muted-foreground transition-colors outline-none hover:bg-muted/50 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
        >
          <X className="size-4" />
          {t.none}
        </button>
      ) : null}
      {options.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t.empty}</p>
      ) : (
        <ul className="-mx-2 space-y-0.5">
          {options.map(({ item, share }) => (
            <li key={item.id}>
              <ItemRow
                item={item}
                share={share}
                onSelect={() => pick(item.id)}
                selected={item.id === value}
                className="min-h-17 py-2"
              />
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
