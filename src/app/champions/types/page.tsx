import type { Metadata } from "next";
import { TypesView } from "@/features/champions/components/data/types-view";

export const metadata: Metadata = {
  title: "Champions Types",
  description: "Type matchups for attack and defense, and the best Pokémon of each type in Champions.",
};

export default function TypesPage() {
  return <TypesView />;
}
