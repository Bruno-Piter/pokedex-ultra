"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { getDexNeighbors, type Catalog, type CatalogPokemon } from "@/lib/data/catalog";
import { pokemonQuery, speciesQuery } from "@/features/pokemon/api/queries";
import { useNeighborNavigation } from "@/features/pokemon/components/detail/neighbor-links";

function toNeighbor(pokemon: CatalogPokemon | null, tab: string) {
  return pokemon
    ? {
        href: `/pokemon/${pokemon.id}${tab !== "overview" ? `?tab=${tab}` : ""}`,
        id: pokemon.id,
        name: pokemon.displayName,
        num: pokemon.speciesId,
        sprites: pokemon.sprites,
      }
    : null;
}

/** Previous and next Pokémon in dex order, with their data loaded ahead. */
export function useDexNavigation(catalog: Catalog | undefined, speciesId: number, tab: string) {
  const queryClient = useQueryClient();
  const { prev, next } = catalog ? getDexNeighbors(catalog, speciesId) : { prev: null, next: null };

  useEffect(() => {
    const timer = setTimeout(() => {
      for (const neighbor of [prev, next]) {
        if (!neighbor) continue;
        void queryClient.prefetchQuery(pokemonQuery(neighbor.id));
        void queryClient.prefetchQuery(speciesQuery(neighbor.speciesId));
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [prev, next, queryClient]);

  return useNeighborNavigation(toNeighbor(prev, tab), toNeighbor(next, tab));
}
