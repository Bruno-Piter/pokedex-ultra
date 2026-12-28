import type { ChampionsItem } from "@/lib/data/champions";
import { ItemSprite } from "@/features/champions/components/item-sprite";
import { useGameText } from "@/features/pokemon/hooks/use-game-text";
import { useFormat } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

/** Item with what it does and how often it's used. */
export function ItemRow({
  item,
  share,
  onSelect,
  selected,
  className,
}: {
  item: ChampionsItem;
  /** Share of teams using it, 0–1. */
  share: number;
  onSelect: () => void;
  /** Leave out when the row isn't a choice. */
  selected?: boolean;
  className?: string;
}) {
  const format = useFormat();
  const translate = useGameText();
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "flex size-full items-center gap-3 rounded-2xl px-3 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring",
        selected && "bg-primary/12 ring-1 ring-primary/50 ring-inset",
        className,
      )}
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted">
        <ItemSprite item={item} className="size-8" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm font-bold">{item.name}</span>
          {share > 0 ? (
            <span className="shrink-0 font-heading text-sm font-bold text-primary tabular-nums">
              {format.share(share)}
            </span>
          ) : null}
        </span>
        <span className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted-foreground">
          {translate(item.description)}
        </span>
      </span>
    </button>
  );
}
