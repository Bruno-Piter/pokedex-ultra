"use client";

import { createStoredValue } from "@/lib/stored-value";

/** Favorite Pokémon by PokéAPI id: a Mega or a regional form is a favorite on its own. */
export type Favorites = ReadonlySet<number>;

export function parseFavorites(raw: string | null): Favorites {
  try {
    const saved: unknown = JSON.parse(raw ?? "[]");
    if (Array.isArray(saved)) return new Set(saved.filter(Number.isSafeInteger));
  } catch {
    // Not ours: start over.
  }
  return new Set();
}

export const favorites = createStoredValue<Favorites>("favorites", parseFavorites, (ids) =>
  JSON.stringify([...ids]),
);

export const useFavorites = favorites.use;

export function toggleFavorite(id: number) {
  const next = new Set(favorites.read());
  if (!next.delete(id)) next.add(id);
  favorites.write(next);
}
