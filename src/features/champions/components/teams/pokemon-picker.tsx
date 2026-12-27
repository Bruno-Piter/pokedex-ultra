"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import type { ChampionsData } from "@/lib/data/champions";
import { PokemonAvatar } from "@/features/champions/components/pokemon-tile";
import { DEFAULT_LIST_FILTERS, filterChampions } from "@/features/champions/utils/pokemon-list";

const MAX_SHOWN = 60;

/** Bottom sheet to choose one Pokémon, most used first. */
export function PokemonPicker({
  data,
  open,
  onOpenChange,
  onPick,
}: {
  data: ChampionsData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const results = useMemo(
    () =>
      filterChampions(data, { ...DEFAULT_LIST_FILTERS, forms: "pokemon", search }).filter(({ id }) =>
        data.usage.has(id),
      ),
    [data, search],
  );

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) setSearch("");
      }}
      title="Teams with…"
      description="Pick a Pokémon to see who it wins with."
    >
      <label className="relative mb-4 block">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search Pokémon…"
          aria-label="Search Pokémon"
          autoComplete="off"
          spellCheck={false}
          className="h-11 w-full rounded-2xl border border-border/70 bg-background/60 pr-3 pl-10 text-[15px] outline-none transition-[border-color,box-shadow] focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
        />
      </label>
      {results.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No tournament team used it.</p>
      ) : (
        <ul className="grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-5">
          {results.slice(0, MAX_SHOWN).map((pokemon) => (
            <li key={pokemon.id}>
              <button
                type="button"
                onClick={() => {
                  onPick(pokemon.id);
                  onOpenChange(false);
                }}
                className="flex w-full flex-col items-center gap-1.5 rounded-2xl py-1.5 text-center transition-[background-color,scale] outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring active:scale-95"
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
    </Sheet>
  );
}
