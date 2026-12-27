import type { Metadata } from "next";
import { MovesView } from "@/features/champions/components/data/moves-view";

export const metadata: Metadata = {
  title: "Champions Moves",
  description: "Every move in Pokémon Champions with its real power, accuracy and PP.",
};

export default function MovesPage() {
  return <MovesView />;
}
