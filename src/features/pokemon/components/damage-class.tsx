import { CircleDashed, Sword, WandSparkles, type LucideIcon } from "lucide-react";
import type { DamageClass } from "@/lib/data/moves";
import { cn } from "@/lib/utils";

/** Look of each move category; colors are theme variables (themes.css). */
export const DAMAGE_CLASS: Record<DamageClass, { label: string; color: string; Icon: LucideIcon }> = {
  physical: { label: "Physical", color: "var(--move-physical)", Icon: Sword },
  special: { label: "Special", color: "var(--move-special)", Icon: WandSparkles },
  status: { label: "Status", color: "var(--move-status)", Icon: CircleDashed },
};

export type CategoryFilter = "all" | DamageClass;

/** Options for a `Segmented` move category filter. */
export const CATEGORY_OPTIONS: { value: CategoryFilter; label: React.ReactNode }[] = [
  { value: "all", label: "All" },
  ...(["physical", "special", "status"] as const).map((value) => {
    const { label, Icon } = DAMAGE_CLASS[value];
    return {
      value,
      label: (
        <>
          <Icon className="size-3 max-[380px]:hidden" />
          {label}
        </>
      ),
    };
  }),
];

export function DamageClassTag({
  damageClass,
  compact = false,
  className,
}: {
  damageClass: DamageClass;
  compact?: boolean;
  className?: string;
}) {
  const { label, color, Icon } = DAMAGE_CLASS[damageClass];
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-full text-[11px] font-bold",
        compact ? "w-6 justify-center" : "px-2",
        className,
      )}
      style={{ color, backgroundColor: `color-mix(in oklab, ${color} 16%, transparent)` }}
      title={label}
    >
      <Icon className="size-3" aria-hidden={!compact} aria-label={compact ? label : undefined} />
      {compact ? null : label}
    </span>
  );
}
