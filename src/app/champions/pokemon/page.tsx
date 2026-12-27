import type { Metadata } from "next";
import { PokemonListView } from "@/features/champions/components/list/pokemon-list-view";

export const metadata: Metadata = {
  title: "Champions Pokémon",
  description: "Every Pokémon and Mega Evolution in Pokémon Champions, by usage, win rate or stats.",
};

export default function ChampionsPokemonPage() {
  return <PokemonListView />;
}
