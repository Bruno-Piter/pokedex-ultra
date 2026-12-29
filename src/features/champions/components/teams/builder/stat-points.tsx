"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import type { ChampionsPokemon } from "@/lib/data/champions";
import {
  calcChampionsStat,
  getNatureEffect,
  MAX_STAT_POINTS,
  TOTAL_STAT_POINTS,
} from "@/features/champions/utils/stats";
import { countPoints, setPoints, type StatPoints } from "@/features/champions/utils/team-builder";
import { STAT_LABELS, STAT_ORDER } from "@/features/pokemon/utils/stats-calculator";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    stat: "Stat",
    points: "Points",
    final: "Lv. 50",
    pointsOf: (stat: string) => `${stat} points`,
    left: "left",
  },
  pt: {
    stat: "Atributo",
    points: "Pontos",
    final: "Nv. 50",
    pointsOf: (stat) => `Pontos de ${stat}`,
    left: "a distribuir",
  },
  ja: {
    stat: "能力",
    points: "ポイント",
    final: "Lv. 50",
    pointsOf: (stat) => `${stat}のポイント`,
    left: "残り",
  },
});

type StatPointsEditorProps = {
  /** The form whose stats are shown: the Mega Evolution when it holds the stone. */
  pokemon: ChampionsPokemon;
  nature: string | null;
  points: StatPoints;
  onChange: (points: StatPoints) => void;
};

/** Spreads the stat points and shows the values they give in battle. */
export function StatPointsEditor({ pokemon, nature, points, onChange }: StatPointsEditorProps) {
  const t = useText(TEXT);
  const labels = useText(STAT_LABELS);
  const left = TOTAL_STAT_POINTS - countPoints(points);

  return (
    <div>
      <div className="mb-1 flex items-center gap-2.5 text-[11px] font-medium text-muted-foreground">
        <span className="w-19 shrink-0">{t.stat}</span>
        <span className="min-w-0 flex-1 truncate" aria-live="polite">
          <strong className="font-heading text-sm font-bold text-foreground tabular-nums">
            {left}
          </strong>{" "}
          {t.left}
        </span>
        <span className="w-10 text-center">{t.points}</span>
        <span className="w-10 text-right">{t.final}</span>
      </div>
      <ul>
        {STAT_ORDER.map((stat) => {
          const value = points[stat] ?? 0;
          const effect = getNatureEffect(nature, stat);
          const change = (next: number) => onChange(setPoints(points, stat, next));
          return (
            <li key={stat} className="flex h-11 items-center gap-2.5">
              <span className="flex w-19 shrink-0 items-center gap-0.5 text-[13px] font-semibold">
                {labels[stat]}
                {effect === "up" ? <ChevronUp className="size-3.5 text-success" /> : null}
                {effect === "down" ? <ChevronDown className="size-3.5 text-destructive" /> : null}
              </span>
              <input
                type="range"
                min={0}
                max={MAX_STAT_POINTS}
                value={value}
                onChange={(event) => change(event.target.valueAsNumber)}
                aria-label={t.pointsOf(labels[stat])}
                className="h-11 min-w-0 flex-1 cursor-pointer touch-pan-y accent-primary"
              />
              <input
                type="text"
                inputMode="numeric"
                value={value}
                onChange={(event) => change(Number(event.target.value.replace(/\D/g, "")))}
                onFocus={(event) => event.target.select()}
                aria-label={t.pointsOf(labels[stat])}
                className="h-8 w-10 rounded-lg border border-border/70 bg-background/60 text-center font-heading text-sm font-bold tabular-nums outline-none focus:border-primary/60 focus:ring-3 focus:ring-primary/15"
              />
              <output
                className={cn(
                  "w-10 text-right font-heading text-base font-black tabular-nums",
                  effect === "up" && "text-success",
                  effect === "down" && "text-destructive",
                )}
              >
                {calcChampionsStat(stat, pokemon.stats[stat], value, effect)}
              </output>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
