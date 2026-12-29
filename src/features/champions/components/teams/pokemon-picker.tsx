"use client";

import { useMemo, useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { PokemonAvatar } from "@/features/champions/components/pokemon-tile";
import { PickerSearch } from "@/features/champions/components/teams/picker-search";
import { DEFAULT_LIST_FILTERS, filterChampions } from "@/features/champions/utils/pokemon-list";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    search: "Search Pokémon",
    more: "Search by name to find the others.",
  },
  pt: {
    search: "Buscar Pokémon",
    more: "Busque pelo nome para achar os outros.",
  },
  ja: {
    search: "ポケモンを検索",
    more: "ほかのポケモンは名前で検索してください。",
  },
});

const MAX_SHOWN = 60;

type PokemonPickerProps = {
  data: ChampionsData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (pokemon: ChampionsPokemon) => void;
  title: string;
  description: string;
  /** Shown when the search finds nobody. */
  empty: string;
  /** Leaves out Pokémon no tournament team has used. */
  usedOnly?: boolean;
  isDisabled?: (pokemon: ChampionsPokemon) => boolean;
};

/** Bottom sheet to choose one Pokémon, most used first. */
export function PokemonPicker({
  data,
  open,
  onOpenChange,
  onPick,
  title,
  description,
  empty,
  usedOnly = false,
  isDisabled,
}: PokemonPickerProps) {
  const t = useText(TEXT);
  const [search, setSearch] = useState("");
  const results = useMemo(() => {
    const found = filterChampions(data, { ...DEFAULT_LIST_FILTERS, forms: "pokemon", search });
    return usedOnly ? found.filter(({ id }) => data.usage.has(id)) : found;
  }, [data, search, usedOnly]);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) setSearch("");
      }}
      title={title}
      description={description}
    >
      <PickerSearch value={search} onChange={setSearch} label={t.search} />
      {results.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-5">
          {results.slice(0, MAX_SHOWN).map((pokemon) => (
            <li key={pokemon.id}>
              <button
                type="button"
                disabled={isDisabled?.(pokemon)}
                onClick={() => {
                  onPick(pokemon);
                  onOpenChange(false);
                }}
                className="flex w-full flex-col items-center gap-1.5 rounded-2xl py-1.5 text-center transition-[background-color,scale] outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring active:scale-95 disabled:pointer-events-none disabled:opacity-35"
              >
                <PokemonAvatar pokemon={pokemon} className="size-14" />
                <span className="line-clamp-2 text-[11px] leading-tight font-semibold">
                  {pokemon.name}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {results.length > MAX_SHOWN ? (
        <p className="mt-4 text-center text-xs text-muted-foreground">{t.more}</p>
      ) : null}
    </Sheet>
  );
}
