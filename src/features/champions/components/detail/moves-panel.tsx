"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Segmented } from "@/components/ui/segmented";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { MoveRow } from "@/features/champions/components/move-row";
import { filterLearnset, getLearnset } from "@/features/champions/utils/learnset";
import { useCategoryOptions, type CategoryFilter } from "@/features/pokemon/components/damage-class";
import { TargetFilter } from "@/features/pokemon/components/filters/target-filter";
import type { TargetFilter as Target } from "@/features/pokemon/utils/move-targets";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    placeholder: (count: number) => `Search ${count} moves or a type…`,
    search: "Search moves",
    category: "Category",
    empty: "No matching moves",
    emptyHint: "Try another search, category or target.",
    note: "Percentages are the share of its tournament teams using the move.",
  },
  pt: {
    placeholder: (count) => `Buscar em ${count} golpes ou por tipo…`,
    search: "Buscar golpes",
    category: "Categoria",
    empty: "Nenhum golpe encontrado",
    emptyHint: "Tente outra busca, categoria ou alvo.",
    note: "As porcentagens mostram a parte dos times de torneio dele que usa o golpe.",
  },
  ja: {
    placeholder: (count) => `${count}個の技やタイプを検索…`,
    search: "技を検索",
    category: "分類",
    empty: "合う技がありません",
    emptyHint: "別の言葉、分類、対象で試してください。",
    note: "割合は、このポケモンの大会チームのうち、その技を使ったチームの比率です。",
  },
});

/** Everything the Pokémon can learn in Champions, most used first. */
export function MovesPanel({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const t = useText(TEXT);
  const categories = useCategoryOptions();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [target, setTarget] = useState<Target>("all");

  const learnset = useMemo(() => getLearnset(data, pokemon), [data, pokemon]);
  const visible = filterLearnset(learnset, { search: query, category, target });

  return (
    <div className="space-y-3">
      <div className="glass-panel space-y-2.5 rounded-3xl p-3 sm:p-4">
        <label className="relative block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.placeholder(learnset.length)}
            aria-label={t.search}
            autoComplete="off"
            spellCheck={false}
            className="h-10 w-full rounded-xl border border-border/70 bg-background/60 pr-3 pl-9 text-sm outline-none transition-[border-color,box-shadow] focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
          />
        </label>
        <Segmented
          label={t.category}
          options={categories}
          value={category}
          onChange={setCategory}
        />
        <TargetFilter value={target} onChange={setTarget} className="-mx-3 px-3 sm:-mx-4 sm:px-4" />
      </div>

      {visible.length === 0 ? (
        <EmptyState title={t.empty} description={t.emptyHint} />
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
            {t.note}
          </p>
        </>
      )}
    </div>
  );
}
