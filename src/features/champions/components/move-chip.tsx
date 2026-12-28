import type { ChampionsMove } from "@/lib/data/champions";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { getTypeColor } from "@/features/pokemon/utils/format";
import { cn } from "@/lib/utils";

/** Move name in its type's color; tapping it shows what the move does. */
export function MoveChip({
  move,
  onSelect,
  label,
  className,
}: {
  move: ChampionsMove | undefined;
  /** Instead of showing what the move does. */
  onSelect?: () => void;
  /** What `onSelect` does, for screen readers. */
  label?: string;
  className?: string;
}) {
  if (!move) return null;
  const color = getTypeColor(move.type);
  return (
    <button
      type="button"
      onClick={onSelect ?? (() => openEntry("move", move.id))}
      aria-label={label}
      className={cn(
        "flex h-8 min-w-0 items-center gap-1.5 rounded-full border pr-3 pl-1 text-left text-xs font-semibold transition-transform outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95",
        className,
      )}
      style={{
        background: `color-mix(in oklab, ${color} 20%, var(--card))`,
        borderColor: `color-mix(in oklab, ${color} 42%, transparent)`,
      }}
    >
      <TypeIcon type={move.type} className="size-6" />
      <span className="truncate">{move.name}</span>
    </button>
  );
}
