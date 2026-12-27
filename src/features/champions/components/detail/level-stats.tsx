import type { StatName } from "@/features/pokemon/types";
import { calcChampionsStat, MAX_STAT_POINTS } from "@/features/champions/utils/stats";
import { STAT_LABELS, STAT_ORDER } from "@/features/pokemon/utils/stats-calculator";

/** Real stat values in battle: no points, full points, and full points with a nature. */
export function LevelStats({ stats }: { stats: Record<StatName, number> }) {
  return (
    <div className="overflow-hidden rounded-2xl ring-1 ring-border/60">
      <table className="w-full table-fixed text-sm">
        <thead>
          <tr className="bg-muted/60 text-[11px] text-muted-foreground">
            <th className="w-[28%] px-3 py-2.5 text-left font-semibold">Stat</th>
            <th className="px-1 py-2.5 text-center font-semibold">0 points</th>
            <th className="px-1 py-2.5 text-center font-semibold">{MAX_STAT_POINTS} points</th>
            <th className="px-1 py-2.5 text-center font-semibold">
              With nature <span className="text-success">+</span>
            </th>
          </tr>
        </thead>
        <tbody className="font-heading tabular-nums">
          {STAT_ORDER.map((stat) => (
            <tr key={stat} className="border-t border-border/40">
              <td className="px-3 py-2 font-sans font-medium">{STAT_LABELS[stat]}</td>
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
