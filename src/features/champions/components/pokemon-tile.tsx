import type { CSSProperties, ReactNode } from "react";
import type { ChampionsPokemon } from "@/lib/data/champions";
import { ChampionsLink } from "@/features/champions/components/champions-link";
import { PokemonArtwork } from "@/features/pokemon/components/pokemon-artwork";
import { getPokemonTypeColors } from "@/features/pokemon/utils/format";
import { cn } from "@/lib/utils";

export function typeVars(types: readonly string[]): CSSProperties {
  const [t1, t2] = getPokemonTypeColors(types);
  return { "--t1": t1, "--t2": t2 } as CSSProperties;
}

type PokemonTileProps = {
  pokemon: ChampionsPokemon;
  /** Below the name. */
  caption?: ReactNode;
  corner?: ReactNode;
  tab?: string;
  className?: string;
};

/** Small colored tile linking to a Pokémon, for grids of many. */
export function PokemonTile({ pokemon, caption, corner, tab, className }: PokemonTileProps) {
  return (
    <ChampionsLink
      pokemon={pokemon}
      tab={tab}
      style={typeVars(pokemon.types)}
      className={cn(
        "type-fill pressable group relative flex min-w-0 flex-col items-center overflow-hidden rounded-2xl px-1 pt-1.5 pb-2 text-center outline-none focus-visible:ring-3 focus-visible:ring-ring",
        className,
      )}
    >
      {corner ? <span className="absolute top-1 right-1 z-10">{corner}</span> : null}
      <span className="relative block aspect-square w-[82%] max-w-20 lg:max-w-24 transition-transform duration-300 ease-[var(--ease-spring)] group-hover:scale-112">
        <PokemonArtwork
          id={pokemon.pokemonId}
          alt=""
          flags={pokemon.sprites}
          sizes="96px"
          className="drop-shadow-[0_5px_6px_rgb(0_0_0/0.35)]"
        />
      </span>
      <span className="mt-1 line-clamp-2 flex min-h-[1.65rem] w-full items-center justify-center text-[11px] leading-[1.15] font-bold text-balance wrap-anywhere">
        {pokemon.name}
      </span>
      {caption ? (
        <span className="mt-0.5 font-heading text-[11px] leading-none font-semibold text-white/85 tabular-nums">
          {caption}
        </span>
      ) : null}
    </ChampionsLink>
  );
}

/** Round portrait, for tight rows. */
export function PokemonAvatar({
  pokemon,
  className,
}: {
  pokemon: ChampionsPokemon;
  className?: string;
}) {
  return (
    <span
      style={typeVars(pokemon.types)}
      className={cn("type-orb relative block size-11 shrink-0 rounded-full", className)}
    >
      <PokemonArtwork id={pokemon.pokemonId} alt="" flags={pokemon.sprites} sizes="48px" className="p-[4%]" />
    </span>
  );
}
