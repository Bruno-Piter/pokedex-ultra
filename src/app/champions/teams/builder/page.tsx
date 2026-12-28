import type { Metadata } from "next";
import { Suspense } from "react";
import { TeamBuilderView } from "@/features/champions/components/teams/builder/team-builder-view";

export const metadata: Metadata = {
  title: "Team Builder",
  description: "Build Pokémon Champions teams with items, moves, abilities and stat points.",
};

export default function TeamBuilderPage() {
  return (
    <Suspense>
      <TeamBuilderView />
    </Suspense>
  );
}
