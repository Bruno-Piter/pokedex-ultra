import type {
  ChampionsData,
  ChampionsPokemon,
  MegaUsage,
  PokemonUsage,
} from "@/lib/data/champions";

/** Tournament numbers of a Pokémon. Mega Evolutions have their own. */
export function getPerformance(
  data: ChampionsData,
  pokemon: ChampionsPokemon,
): PokemonUsage | MegaUsage | undefined {
  return pokemon.kind === "mega"
    ? data.megaUsage.get(pokemon.id)
    : data.usage.get(pokemon.species);
}
