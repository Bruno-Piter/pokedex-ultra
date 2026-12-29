import { Check } from "lucide-react";
import type { ChampionsMove } from "@/lib/data/champions";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { DamageClassTag } from "@/features/pokemon/components/damage-class";
import { TargetIcon } from "@/features/pokemon/components/target-icon";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { useGameText } from "@/features/pokemon/hooks/use-game-text";
import {
  getTargetGroup,
  hitsMany,
  TARGET_GROUP_LABELS,
} from "@/features/pokemon/utils/move-targets";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: { power: "Pwr", accuracy: "Acc" },
  pt: { power: "Poder", accuracy: "Prec." },
  ja: { power: "威力", accuracy: "命中" },
});

function Value({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className="w-9 text-center">
      <span className="block text-[10px] leading-none text-muted-foreground">{label}</span>
      <span className="mt-1 block font-heading text-sm leading-none font-bold tabular-nums">
        {children}
      </span>
    </span>
  );
}

type MoveRowProps = {
  move: ChampionsMove;
  /** Share of teams using it, 0–1. */
  share?: number;
  /** Turns the row into a choice, which also says what the move does. */
  choice?: { selected: boolean; disabled: boolean; onToggle: () => void };
  className?: string;
};

/** Move with its main numbers; tapping it opens the full description or picks it. */
export function MoveRow({ move, share, choice, className }: MoveRowProps) {
  const t = useText(TEXT);
  const format = useFormat();
  const translate = useGameText();
  const targets = useText(TARGET_GROUP_LABELS);
  const group = hitsMany(move.target) ? getTargetGroup(move.target) : undefined;
  return (
    <button
      type="button"
      onClick={choice ? choice.onToggle : () => openEntry("move", move.id)}
      aria-pressed={choice?.selected}
      disabled={choice?.disabled}
      className={cn(
        "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-45",
        choice?.selected && "bg-primary/12",
        className,
      )}
    >
      {choice?.selected ? (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-5" strokeWidth={3} />
        </span>
      ) : (
        <TypeIcon type={move.type} className="size-9" />
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{move.name}</span>
        <span className="mt-1 flex items-center gap-1.5">
          <DamageClassTag damageClass={move.category} />
          {group ? (
            <span role="img" aria-label={targets[group]} title={targets[group]}>
              <TargetIcon group={group} className="size-4 text-primary" />
            </span>
          ) : null}
          {share ? (
            <span className="rounded-full bg-primary/12 px-2 font-heading text-[11px] leading-5 font-bold text-primary tabular-nums">
              {format.share(share)}
            </span>
          ) : null}
        </span>
        {choice ? (
          <span className="mt-1 line-clamp-2 text-xs leading-snug text-muted-foreground">
            {translate(move.description)}
          </span>
        ) : null}
      </span>
      <span className="flex shrink-0">
        <Value label={t.power}>{move.power ?? "—"}</Value>
        <Value label={t.accuracy}>{move.accuracy ?? "—"}</Value>
        <Value label="PP">{move.pp}</Value>
      </span>
    </button>
  );
}
