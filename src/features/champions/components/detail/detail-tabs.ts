import { BarChart3, BookOpen, Swords, UsersRound, Wrench } from "lucide-react";
import type { TabItem } from "@/components/ui/tab-bar";
import { useUrlChoice } from "@/hooks/use-url-choice";

export type ChampionsTab = "overview" | "builds" | "usage" | "moves" | "teams";

export const CHAMPIONS_TABS: readonly TabItem<ChampionsTab>[] = [
  { id: "overview", label: { en: "Overview", pt: "Geral", ja: "概要" }, icon: BookOpen },
  { id: "builds", label: { en: "Builds", pt: "Builds", ja: "型" }, icon: Wrench },
  { id: "usage", label: { en: "Usage", pt: "Uso", ja: "使用率" }, icon: BarChart3 },
  { id: "moves", label: { en: "Moves", pt: "Golpes", ja: "技" }, icon: Swords },
  { id: "teams", label: { en: "Teams", pt: "Times", ja: "チーム" }, icon: UsersRound },
];

const TAB_IDS = CHAMPIONS_TABS.map((tab) => tab.id);

export function useChampionsTab() {
  return useUrlChoice<ChampionsTab>("tab", TAB_IDS, "overview");
}
