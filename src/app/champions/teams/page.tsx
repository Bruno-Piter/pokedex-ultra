import type { Metadata } from "next";
import { Suspense } from "react";
import { TeamsView } from "@/features/champions/components/teams/teams-view";

export const metadata: Metadata = {
  title: "Champions Teams",
  description: "Winning tournament teams and the best duos and trios in Pokémon Champions.",
};

export default function TeamsPage() {
  return (
    <Suspense>
      <TeamsView />
    </Suspense>
  );
}
