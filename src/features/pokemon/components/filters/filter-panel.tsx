"use client";

import { Switch } from "@base-ui/react/switch";
import { ArrowUpDown, Dna, Layers, Shapes, Swords } from "lucide-react";
import { FilterSection } from "@/components/layout/filter-section";
import { setCatalogFilters } from "@/features/pokemon/state/catalog-view-store";
import { isSortActive, type FilterState } from "@/features/pokemon/utils/catalog-filters";
import { GenerationFilter } from "@/features/pokemon/components/filters/generation-filter";
import { MoveCombobox } from "@/features/pokemon/components/filters/move-combobox";
import { SortControl } from "@/features/pokemon/components/filters/sort-control";
import { TypeFilter } from "@/features/pokemon/components/filters/type-filter";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    sort: "Sort",
    type: "Type",
    typeHint: "Pick up to 2 — Pokémon must have both.",
    generation: "Generation",
    moves: "Moves",
    movesHint: "Pokémon that can learn every selected move (up to 4).",
    forms: "Forms",
    showForms: "Show alternate forms",
    formsHint: "Megas, Gigantamax, regional forms…",
  },
  pt: {
    sort: "Ordenar",
    type: "Tipo",
    typeHint: "Escolha até 2: o Pokémon precisa ter os dois.",
    generation: "Geração",
    moves: "Golpes",
    movesHint: "Pokémon que podem aprender todos os golpes escolhidos (até 4).",
    forms: "Formas",
    showForms: "Mostrar formas alternativas",
    formsHint: "Megas, Gigantamax, formas regionais…",
  },
  ja: {
    sort: "並び順",
    type: "タイプ",
    typeHint: "2つまで。両方を持つポケモンだけになります。",
    generation: "世代",
    moves: "技",
    movesHint: "選んだ技をすべて覚えるポケモン（4つまで）。",
    forms: "すがた",
    showForms: "別のすがたも表示",
    formsHint: "メガシンカ、キョダイマックス、リージョンフォームなど。",
  },
});

/** How many filters are on, for the title of the panel. */
export const FILTER_SUMMARY = defineText({
  en: (active: number) => (active === 0 ? "Showing everything" : `${active} active`),
  pt: (active) =>
    active === 0 ? "Mostrando tudo" : `${active} ${active === 1 ? "ativo" : "ativos"}`,
  ja: (active) => (active === 0 ? "すべて表示中" : `条件 ${active}件`),
});

type FilterPanelProps = {
  filters: FilterState;
  moveNames: string[];
  className?: string;
};

/** Filter controls shared by the desktop sidebar and the mobile bottom sheet. */
export function FilterPanel({ filters, moveNames, className }: FilterPanelProps) {
  const t = useText(TEXT);
  const update = (next: Partial<FilterState>) => setCatalogFilters(next);

  return (
    <div className={cn("space-y-6", className)}>
      <FilterSection
        icon={<ArrowUpDown className="size-3.5" />}
        title={t.sort}
        activeCount={isSortActive(filters) ? 1 : 0}
      >
        <SortControl filters={filters} onChange={update} />
      </FilterSection>

      <FilterSection
        icon={<Dna className="size-3.5" />}
        title={t.type}
        hint={t.typeHint}
        activeCount={filters.types.length}
      >
        <TypeFilter value={filters.types} onChange={(types) => update({ types })} />
      </FilterSection>

      <FilterSection
        icon={<Layers className="size-3.5" />}
        title={t.generation}
        activeCount={filters.generation ? 1 : 0}
      >
        <GenerationFilter
          value={filters.generation}
          onChange={(generation) => update({ generation })}
        />
      </FilterSection>

      <FilterSection
        icon={<Swords className="size-3.5" />}
        title={t.moves}
        hint={t.movesHint}
        activeCount={filters.moves.length}
      >
        <MoveCombobox
          moveNames={moveNames}
          value={filters.moves}
          onChange={(moves) => update({ moves })}
        />
      </FilterSection>

      <FilterSection
        icon={<Shapes className="size-3.5" />}
        title={t.forms}
        activeCount={filters.showForms ? 0 : 1}
      >
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/40 px-3 py-2.5">
          <span className="text-sm">
            {t.showForms}
            <span className="block text-[11px] text-muted-foreground">
              {t.formsHint}
            </span>
          </span>
          <Switch.Root
            checked={filters.showForms}
            onCheckedChange={(showForms) => update({ showForms })}
            className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-muted p-0.5 ring-1 ring-border/60 transition-colors data-[checked]:bg-primary"
          >
            <Switch.Thumb className="size-5 rounded-full bg-white shadow-md transition-transform duration-200 ease-[var(--ease-spring)] data-[checked]:translate-x-5" />
          </Switch.Root>
        </label>
      </FilterSection>
    </div>
  );
}
