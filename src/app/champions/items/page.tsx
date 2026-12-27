import type { Metadata } from "next";
import { ItemsView } from "@/features/champions/components/data/items-view";

export const metadata: Metadata = {
  title: "Champions Items",
  description: "Held items, berries and Mega Stones of Pokémon Champions and who uses them.",
};

export default function ItemsPage() {
  return <ItemsView />;
}
