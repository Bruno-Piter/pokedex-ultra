import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { Tier } from "@/lib/data/champions";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: "size-6 rounded-lg text-[13px]",
  md: "size-8 rounded-xl text-base",
  lg: "size-11 rounded-2xl text-2xl",
};

export function tierColor(tier: Tier): string {
  return `var(--tier-${tier.toLowerCase()})`;
}

export function TierBadge({
  tier,
  size = "sm",
  className,
}: {
  tier: Tier;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center font-heading font-black text-[#1a0a10] font-wide shadow-[inset_0_1px_0_rgb(255_255_255/0.5)]",
        SIZES[size],
        className,
      )}
      style={{ background: tierColor(tier) }}
      aria-label={`Tier ${tier}`}
    >
      {tier}
    </span>
  );
}

/** Usage change along the season, in percentage points. Small changes are hidden. */
export function Trend({ value, className }: { value: number; className?: string }) {
  const points = value * 100;
  if (Math.abs(points) < 0.5) return null;
  const up = points > 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-heading text-[11px] font-bold tabular-nums",
        up ? "text-success" : "text-destructive",
        className,
      )}
      title={`${up ? "Up" : "Down"} ${Math.abs(points).toFixed(1)} points this season`}
    >
      <Icon className="size-3.5" strokeWidth={2.75} />
      {Math.abs(points).toFixed(1)}
    </span>
  );
}
