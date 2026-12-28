import { BarChart3, BookOpen, Swords, UsersRound, Wrench } from "lucide-react";
import type { TabItem } from "@/components/ui/tab-bar";
import { useUrlChoice } from "@/hooks/use-url-choice";

export type ChampionsTab = "overview" | "builds" | "usage" | "moves" | "teams";

export const CHAMPIONS_TABS: readonly TabItem<ChampionsTab>[] = [
  { id: "overview", label: { en: "Overview", pt: "Geral" }, icon: BookOpen },
  { id: "builds", label: { en: "Builds", pt: "Builds" }, icon: Wrench },
  { id: "usage", label: { en: "Usage", pt: "Uso" }, icon: BarChart3 },
  { id: "moves", label: { en: "Moves", pt: "Golpes" }, icon: Swords },
  { id: "teams", label: { en: "Teams", pt: "Times" }, icon: UsersRound },
];

const TAB_IDS = CHAMPIONS_TABS.map((tab) => tab.id);

export function useChampionsTab() {
  return useUrlChoice<ChampionsTab>("tab", TAB_IDS, "overview");
}
