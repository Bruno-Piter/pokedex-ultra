import { BarChart3, BookOpen, GitBranch, Swords } from "lucide-react";
import type { TabItem } from "@/components/ui/tab-bar";
import { useUrlChoice } from "@/hooks/use-url-choice";

export type DetailTab = "overview" | "stats" | "moves" | "evolution";

export const DETAIL_TABS: readonly TabItem<DetailTab>[] = [
  { id: "overview", label: "Overview", icon: BookOpen },
  { id: "stats", label: "Stats", icon: BarChart3 },
  { id: "moves", label: "Moves", icon: Swords },
  { id: "evolution", label: "Evolution", icon: GitBranch },
];

const TAB_IDS = DETAIL_TABS.map((tab) => tab.id);

/** Active tab, kept in `?tab=` so reloads, Back and prev/next keep it. */
export function useDetailTab() {
  return useUrlChoice<DetailTab>("tab", TAB_IDS, "overview");
}
