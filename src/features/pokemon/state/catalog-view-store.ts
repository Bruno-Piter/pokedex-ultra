import { useSyncExternalStore } from "react";
import type { ScrollMemory } from "@/components/layout/virtual-grid";
import {
  DEFAULT_FILTERS,
  type FilterState,
} from "@/features/pokemon/utils/catalog-filters";

/*
 * List view state that must survive navigating to a Pokémon and back:
 * filters (also kept in sessionStorage, so a reload keeps them) and the
 * window scroll positions.
 */

const SESSION_KEY = "pokedex-catalog-filters-v2";
const listeners = new Set<() => void>();

function readSessionFilters(): FilterState {
  if (typeof window === "undefined") return DEFAULT_FILTERS;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return DEFAULT_FILTERS;
    const parsed = JSON.parse(raw) as Partial<FilterState>;
    return {
      ...DEFAULT_FILTERS,
      ...parsed,
      types: Array.isArray(parsed.types) ? parsed.types : [],
      sortStats: Array.isArray(parsed.sortStats) ? parsed.sortStats : [],
      moves: Array.isArray(parsed.moves) ? parsed.moves : [],
    };
  } catch {
    return DEFAULT_FILTERS;
  }
}

let state = readSessionFilters();
/** The whole list and the favorites are two lists: each one keeps its place. */
const scrollY = { all: 0, favorites: 0 };

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getFilters = () => state;
const getServerFilters = () => DEFAULT_FILTERS;

export function useCatalogFilters(): FilterState {
  return useSyncExternalStore(subscribe, getFilters, getServerFilters);
}

export function getCatalogFilters(): FilterState {
  return state;
}

/** Same filters, whether or not only the favorites are showing. */
function sameResults(a: FilterState, b: FilterState): boolean {
  return JSON.stringify({ ...a, favorites: false }) === JSON.stringify({ ...b, favorites: false });
}

export function setCatalogFilters(
  update: Partial<FilterState> | ((filters: FilterState) => FilterState),
) {
  const next =
    typeof update === "function" ? update(state) : { ...state, ...update };
  if (next === state) return;
  // Other results: the old places mean nothing in them.
  if (!sameResults(state, next)) scrollY.all = scrollY.favorites = 0;
  state = next;
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  emit();
}

/** Clears the panel filters; `everything` also clears the search box and the favorites button. */
export function resetCatalogFilters({ everything = false } = {}) {
  setCatalogFilters((filters) => ({
    ...DEFAULT_FILTERS,
    ...(everything ? null : { search: filters.search, favorites: filters.favorites }),
  }));
}

const createScroll = (list: keyof typeof scrollY): ScrollMemory => ({
  get: () => scrollY[list],
  save: (next) => {
    scrollY[list] = next;
  },
});

/** Scroll position of each list, restored when coming back to it. */
export const catalogScroll = {
  all: createScroll("all"),
  favorites: createScroll("favorites"),
};
