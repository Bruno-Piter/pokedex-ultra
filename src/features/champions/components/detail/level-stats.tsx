import type { StatName } from "@/features/pokemon/types";
import { calcChampionsStat, MAX_STAT_POINTS } from "@/features/champions/utils/stats";
import { STAT_LABELS, STAT_ORDER } from "@/features/pokemon/utils/stats-calculator";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: { stat: "Stat", points: (count: number) => `${count} points`, nature: "With nature" },
  pt: { stat: "Atributo", points: (count) => `${count} pontos`, nature: "Com natureza" },
  ja: { stat: "能力", points: (count) => `${count}ポイント`, nature: "性格補正あり" },
});

/** Real stat values in battle: no points, full points, and full points with a nature. */
export function LevelStats({ stats }: { stats: Record<StatName, number> }) {
  const t = useText(TEXT);
  const labels = useText(STAT_LABELS);
  return (
    <div className="overflow-hidden rounded-2xl ring-1 ring-border/60">
      <table className="w-full table-fixed text-sm">
        <thead>
          <tr className="bg-muted/60 text-[11px] text-muted-foreground">
            <th className="w-[28%] px-3 py-2.5 text-left font-semibold">{t.stat}</th>
            <th className="px-1 py-2.5 text-center font-semibold">{t.points(0)}</th>
            <th className="px-1 py-2.5 text-center font-semibold">{t.points(MAX_STAT_POINTS)}</th>
            <th className="px-1 py-2.5 text-center font-semibold">
              {t.nature} <span className="text-success">+</span>
            </th>
          </tr>
        </thead>
        <tbody className="font-heading tabular-nums">
          {STAT_ORDER.map((stat) => (
            <tr key={stat} className="border-t border-border/40">
              <td className="px-3 py-2 font-sans font-medium">{labels[stat]}</td>
              <td className="py-2 text-center text-muted-foreground">
                {calcChampionsStat(stat, stats[stat])}
              </td>
              <td className="py-2 text-center font-semibold">
                {calcChampionsStat(stat, stats[stat], MAX_STAT_POINTS)}
              </td>
              <td className="py-2 text-center font-bold text-success">
                {stat === "hp" ? (
                  <span className="font-normal text-muted-foreground">—</span>
                ) : (
                  calcChampionsStat(stat, stats[stat], MAX_STAT_POINTS, "up")
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
