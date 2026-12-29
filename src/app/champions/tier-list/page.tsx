import type { Metadata } from "next";
import { TierListView } from "@/features/champions/components/tiers/tier-list-view";

export const metadata: Metadata = {
  title: "Champions Tier List",
  description: "The best Pokémon and Mega Evolutions of the season in Pokémon Champions.",
};

export default function TierListPage() {
  return <TierListView />;
}
