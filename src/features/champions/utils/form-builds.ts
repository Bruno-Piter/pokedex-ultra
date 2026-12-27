import type { Build, ChampionsData, ChampionsPokemon, Team } from "@/lib/data/champions";

/** Builds of a Pokémon; a Mega Evolution only counts the ones holding its stone. */
export function getBuilds(data: ChampionsData, pokemon: ChampionsPokemon): Build[] {
  const builds = data.usage.get(pokemon.species)?.builds ?? [];
  return pokemon.stone ? builds.filter((build) => build.item === pokemon.stone) : builds;
}

/** Best tournament teams with a Pokémon (or with its Mega Evolution). */
export function getTopTeams(
  data: ChampionsData,
  teams: readonly Team[],
  pokemon: ChampionsPokemon,
): Team[] {
  const found = (data.usage.get(pokemon.species)?.teams ?? []).flatMap((index) => teams[index] ?? []);
  return pokemon.kind === "mega"
    ? found.filter((team) => team.sets.some((set) => set.mega === pokemon.id))
    : found;
}
