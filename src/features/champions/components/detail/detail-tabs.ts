import { BarChart3, BookOpen, Swords, UsersRound, Wrench } from "lucide-react";
import type { TabItem } from "@/components/ui/tab-bar";
import { useUrlChoice } from "@/hooks/use-url-choice";

export type ChampionsTab = "overview" | "builds" | "usage" | "moves" | "teams";

export const CHAMPIONS_TABS: readonly TabItem<ChampionsTab>[] = [
  { id: "overview", label: "Overview", icon: BookOpen },
  { id: "builds", label: "Builds", icon: Wrench },
  { id: "usage", label: "Usage", icon: BarChart3 },
  { id: "moves", label: "Moves", icon: Swords },
  { id: "teams", label: "Teams", icon: UsersRound },
];

const TAB_IDS = CHAMPIONS_TABS.map((tab) => tab.id);

export function useChampionsTab() {
  return useUrlChoice<ChampionsTab>("tab", TAB_IDS, "overview");
}
