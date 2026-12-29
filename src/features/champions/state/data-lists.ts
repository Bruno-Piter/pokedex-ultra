import type { AbilitySort, ItemKind, MoveSort } from "@/features/champions/utils/data-lists";
import type { CategoryFilter } from "@/features/pokemon/components/damage-class";
import type { TargetFilter } from "@/features/pokemon/utils/move-targets";
import { createViewStore } from "@/lib/view-store";

/** Filters and scroll position of the reference lists. */
export const movesView = createViewStore({
  search: "",
  types: [] as string[],
  category: "all" as CategoryFilter,
  target: "all" as TargetFilter,
  sort: "usage" as MoveSort,
});

export const itemsView = createViewStore({ search: "", kind: "all" as ItemKind });

export const abilitiesView = createViewStore({ search: "", sort: "usage" as AbilitySort });
