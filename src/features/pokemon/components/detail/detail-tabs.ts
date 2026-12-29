import { BarChart3, BookOpen, GitBranch, Swords } from "lucide-react";
import type { TabItem } from "@/components/ui/tab-bar";
import { useUrlChoice } from "@/hooks/use-url-choice";

export type DetailTab = "overview" | "stats" | "moves" | "evolution";

export const DETAIL_TABS: readonly TabItem<DetailTab>[] = [
  { id: "overview", label: { en: "Overview", pt: "Geral", ja: "概要" }, icon: BookOpen },
  { id: "stats", label: { en: "Stats", pt: "Atributos", ja: "能力" }, icon: BarChart3 },
  { id: "moves", label: { en: "Moves", pt: "Golpes", ja: "技" }, icon: Swords },
  { id: "evolution", label: { en: "Evolution", pt: "Evolução", ja: "進化" }, icon: GitBranch },
];

const TAB_IDS = DETAIL_TABS.map((tab) => tab.id);

/** Active tab, kept in `?tab=` so reloads, Back and prev/next keep it. */
export function useDetailTab() {
  return useUrlChoice<DetailTab>("tab", TAB_IDS, "overview");
}
