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

/** Breaks in the middle on a phone, at the size of the other names. */
const LONG_WORD = /\S{11}/;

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
      <span
        className={cn(
          "mt-1 -mx-0.5 line-clamp-2 flex min-h-[1.65rem] items-center justify-center self-stretch text-[11px] leading-[1.15] font-bold tracking-tight text-balance wrap-anywhere",
          LONG_WORD.test(pokemon.name) && "max-sm:text-[10px]",
        )}
      >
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
