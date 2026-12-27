import type { Metadata } from "next";
import { AbilitiesView } from "@/features/champions/components/data/abilities-view";

export const metadata: Metadata = {
  title: "Champions Abilities",
  description: "Every ability in Pokémon Champions, what it does and who has it.",
};

export default function AbilitiesPage() {
  return <AbilitiesView />;
}
