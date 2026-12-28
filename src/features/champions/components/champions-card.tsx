import { memo, ViewTransition, type ReactNode } from "react";
import { joinTypeNames } from "@/features/pokemon/utils/type-names";
import type { ChampionsPokemon, Tier } from "@/lib/data/champions";
import { ChampionsLink } from "@/features/champions/components/champions-link";
import { TierBadge } from "@/features/champions/components/tier-badge";
import { PendingGlow, TypeCard } from "@/features/pokemon/components/catalog/pokemon-card";
import { PokemonArtwork } from "@/features/pokemon/components/pokemon-artwork";
import { formatDexNumber } from "@/features/pokemon/utils/format";
import { useLanguage } from "@/lib/i18n/use-language";

type ChampionsCardProps = {
  pokemon: ChampionsPokemon;
  tier?: Tier | null;
  metric?: ReactNode;
  enterDelay?: number | null;
  /** Visible as soon as the page opens. */
  eager?: boolean;
};

/** Pokémon card of the Champions lists; its artwork flies into the detail page. */
export const ChampionsCard = memo(function ChampionsCard({
  pokemon,
  tier,
  metric,
  enterDelay = null,
  eager = enterDelay !== null,
}: ChampionsCardProps) {
  const [language] = useLanguage();
  return (
    <TypeCard
      types={pokemon.types}
      number={formatDexNumber(pokemon.num)}
      name={pokemon.name}
      enterDelay={enterDelay}
      corner={tier ? <TierBadge tier={tier} size="md" /> : null}
      metric={metric}
      link={
        <ChampionsLink
          pokemon={pokemon}
          aria-label={`${pokemon.name}, ${joinTypeNames(pokemon.types, language)}${tier ? `, tier ${tier}` : ""}`}
          className="absolute inset-0 rounded-[inherit] outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-inset"
        >
          <PendingGlow />
        </ChampionsLink>
      }
      artwork={
        <ViewTransition name={`pokemon-art-${pokemon.pokemonId}`} share="morph" default="none">
          <div className="relative size-full">
            <PokemonArtwork
              id={pokemon.pokemonId}
              alt=""
              flags={pokemon.sprites}
              sizes="(min-width: 640px) 200px, 45vw"
              eager={eager}
              className="drop-shadow-[0_10px_12px_rgb(0_0_0/0.35)]"
            />
          </div>
        </ViewTransition>
      }
    />
  );
});
