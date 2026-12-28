import { getNature } from "@/features/champions/utils/stats";
import type { StatName } from "@/features/pokemon/types";
import { STAT_SHORT_LABELS } from "@/features/pokemon/utils/stats-calculator";
import type { Language } from "@/lib/i18n/language";

/** "+Atk −SpA", or null for natures that change nothing. */
export function describeNature(id: string, language: Language): string | null {
  const { up, down } = getNature(id);
  const short = (stat: StatName) => STAT_SHORT_LABELS[language][stat];
  return up && down ? `+${short(up)} −${short(down)}` : null;
}
