"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import type { ReactNode } from "react";
import type { CatalogPokemon } from "@/lib/data/catalog";
import { pokemonQuery, speciesQuery } from "@/features/pokemon/api/queries";
import { formatDexNumber } from "@/features/pokemon/utils/format";

/** Link covering its (relative) parent. Loads the Pokémon's data on intent. */
export function PokemonLink({
  pokemon,
  children,
}: {
  pokemon: CatalogPokemon;
  children?: ReactNode;
}) {
  const queryClient = useQueryClient();
  const prefetch = () => {
    void queryClient.prefetchQuery(pokemonQuery(pokemon.id));
    void queryClient.prefetchQuery(speciesQuery(pokemon.speciesId));
  };

  return (
    <Link
      href={`/pokemon/${pokemon.id}`}
      transitionTypes={["nav-forward"]}
      onPointerEnter={prefetch}
      onTouchStart={prefetch}
      onFocus={prefetch}
      className="absolute inset-0 rounded-[inherit] outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-inset"
      aria-label={`${pokemon.displayName}, ${formatDexNumber(pokemon.speciesId)}, ${pokemon.types.join(" and ")}`}
    >
      {children}
    </Link>
  );
}
