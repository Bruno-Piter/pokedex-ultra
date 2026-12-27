import type { Metadata } from "next";
import { EffectsView } from "@/features/champions/components/data/effects-view";

export const metadata: Metadata = {
  title: "Champions Effects",
  description: "Status conditions, weather, terrain, hazards and the numbers behind them in Pokémon Champions.",
};

export default function EffectsPage() {
  return <EffectsView />;
}
