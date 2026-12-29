"use client";

import { useMemo, useState } from "react";
import { Segmented } from "@/components/ui/segmented";
import { Sheet, SheetClose } from "@/components/ui/sheet";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { MoveRow } from "@/features/champions/components/move-row";
import { PickerSearch } from "@/features/champions/components/teams/picker-search";
import { filterLearnset, getLearnset } from "@/features/champions/utils/learnset";
import { MAX_MOVES } from "@/features/champions/utils/team-builder";
import { useCategoryOptions, type CategoryFilter } from "@/features/pokemon/components/damage-class";
import { TargetFilter } from "@/features/pokemon/components/filters/target-filter";
import type { TargetFilter as Target } from "@/features/pokemon/utils/move-targets";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    title: (name: string) => `Moves of ${name}`,
    count: (count: number, max: number) => `${count} of ${max} chosen`,
    search: "Search moves or a type",
    category: "Category",
    empty: "No matching moves.",
    done: "Done",
  },
  pt: {
    title: (name) => `Golpes de ${name}`,
    count: (count, max) => `${count} de ${max} escolhidos`,
    search: "Buscar golpes ou um tipo",
    category: "Categoria",
    empty: "Nenhum golpe encontrado.",
    done: "Pronto",
  },
  ja: {
    title: (name) => `${name}の技`,
    count: (count, max) => `${max}個中${count}個を選択`,
    search: "技かタイプで検索",
    category: "分類",
    empty: "合う技がありません。",
    done: "完了",
  },
});

type MovePickerProps = {
  data: ChampionsData;
  pokemon: ChampionsPokemon;
  value: readonly string[];
  onChange: (moves: string[]) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Bottom sheet to choose up to four moves, most used first. */
export function MovePicker({ data, pokemon, value, onChange, open, onOpenChange }: MovePickerProps) {
  const t = useText(TEXT);
  const categories = useCategoryOptions();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [target, setTarget] = useState<Target>("all");
  const learnset = useMemo(() => getLearnset(data, pokemon), [data, pokemon]);
  const visible = filterLearnset(learnset, { search, category, target });
  const full = value.length >= MAX_MOVES;

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => {
        if (isOpen) return;
        setSearch("");
        setCategory("all");
        setTarget("all");
      }}
      title={t.title(pokemon.name)}
      description={<span aria-live="polite">{t.count(value.length, MAX_MOVES)}</span>}
      footer={
        <SheetClose className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-[0.98]">
          {t.done}
        </SheetClose>
      }
    >
      <PickerSearch value={search} onChange={setSearch} label={t.search} />
      <Segmented
        label={t.category}
        options={categories}
        value={category}
        onChange={setCategory}
      />
      <TargetFilter value={target} onChange={setTarget} className="-mx-5 mt-1.5 mb-2 px-5" />
      {visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t.empty}</p>
      ) : (
        <ul className="-mx-2 space-y-0.5">
          {visible.map(({ move, share }) => {
            const selected = value.includes(move.id);
            return (
              <li key={move.id}>
                <MoveRow
                  move={move}
                  share={share}
                  className="rounded-2xl"
                  choice={{
                    selected,
                    disabled: full && !selected,
                    onToggle: () =>
                      onChange(
                        selected ? value.filter((id) => id !== move.id) : [...value, move.id],
                      ),
                  }}
                />
              </li>
            );
          })}
        </ul>
      )}
    </Sheet>
  );
}
