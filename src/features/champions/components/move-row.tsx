import type { ChampionsMove } from "@/lib/data/champions";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { formatShare } from "@/features/champions/utils/format";
import { DamageClassTag } from "@/features/pokemon/components/damage-class";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { cn } from "@/lib/utils";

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

/** Move with its main numbers; tapping it opens the full description. */
export function MoveRow({
  move,
  share,
  className,
}: {
  move: ChampionsMove;
  /** Share of teams using it, 0–1. */
  share?: number;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => openEntry("move", move.id)}
      className={cn(
        "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset",
        className,
      )}
    >
      <TypeIcon type={move.type} className="size-9" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{move.name}</span>
        <span className="mt-1 flex items-center gap-1.5">
          <DamageClassTag damageClass={move.category} />
          {share ? (
            <span className="rounded-full bg-primary/12 px-2 font-heading text-[11px] leading-5 font-bold text-primary tabular-nums">
              {formatShare(share)}
            </span>
          ) : null}
        </span>
      </span>
      <span className="flex shrink-0">
        <Value label="Pwr">{move.power ?? "—"}</Value>
        <Value label="Acc">{move.accuracy ?? "—"}</Value>
        <Value label="PP">{move.pp}</Value>
      </span>
    </button>
  );
}
