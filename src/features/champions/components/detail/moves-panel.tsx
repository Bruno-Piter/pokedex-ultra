"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Segmented } from "@/components/ui/segmented";
import { normalizeSearchText } from "@/lib/data/catalog";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { MoveRow } from "@/features/champions/components/move-row";
import { CATEGORY_OPTIONS, type CategoryFilter } from "@/features/pokemon/components/damage-class";

/** Everything the Pokémon can learn in Champions, most used first. */
export function MovesPanel({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");

  const learnset = useMemo(() => {
    const shares = new Map(
      data.usage.get(pokemon.species)?.moves.map(({ id, share }) => [id, share]),
    );
    return pokemon.moves
      .flatMap((id) => data.moves.get(id) ?? [])
      .map((move) => ({ move, share: shares.get(move.id) ?? 0 }))
      .sort((a, b) => b.share - a.share || a.move.name.localeCompare(b.move.name));
  }, [data, pokemon]);

  const search = normalizeSearchText(query);
  const visible = learnset.filter(
    ({ move }) =>
      (category === "all" || move.category === category) &&
      (!search || move.search.includes(search) || move.type.startsWith(search)),
  );

  return (
    <div className="space-y-3">
      <div className="glass-panel space-y-2.5 rounded-3xl p-3 sm:p-4">
        <label className="relative block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${learnset.length} moves or a type…`}
            aria-label="Search moves"
            autoComplete="off"
            spellCheck={false}
            className="h-10 w-full rounded-xl border border-border/70 bg-background/60 pr-3 pl-9 text-sm outline-none transition-[border-color,box-shadow] focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
          />
        </label>
        <Segmented
          label="Category"
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={setCategory}
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState title="No matching moves" description="Try another search or category." />
      ) : (
        <>
          <ul className="glass-panel divide-y divide-border/50 overflow-hidden rounded-3xl xl:grid xl:grid-cols-2 xl:divide-y-0">
            {visible.map(({ move, share }) => (
              <li key={move.id}>
                <MoveRow move={move} share={share} />
              </li>
            ))}
          </ul>
          <p className="px-1 text-[11px] text-muted-foreground">
            Percentages are the share of its tournament teams using the move.
          </p>
        </>
      )}
    </div>
  );
}
