import type { Metadata } from "next";
import { HubView } from "@/features/champions/components/hub/hub-view";

export const metadata: Metadata = {
  title: "Pokémon Champions",
  description:
    "Tier list, meta builds, winning teams, moves, items and abilities of Pokémon Champions.",
};

export default function ChampionsHomePage() {
  return <HubView />;
}
