"use client";

import { CircleDashed, Sword, WandSparkles, type LucideIcon } from "lucide-react";
import type { DamageClass } from "@/lib/data/moves";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { DAMAGE_CLASS_LABELS } from "@/features/pokemon/utils/move-groups";
import { cn } from "@/lib/utils";

/** Look of each move category; colors are theme variables (themes.css). */
export const DAMAGE_CLASS: Record<DamageClass, { color: string; Icon: LucideIcon }> = {
  physical: { color: "var(--move-physical)", Icon: Sword },
  special: { color: "var(--move-special)", Icon: WandSparkles },
  status: { color: "var(--move-status)", Icon: CircleDashed },
};

const TEXT = defineText({ en: { all: "All" }, pt: { all: "Todos" }, ja: { all: "すべて" } });

export type CategoryFilter = "all" | DamageClass;

/** Options for a `Segmented` move category filter. */
export function useCategoryOptions(): { value: CategoryFilter; label: React.ReactNode }[] {
  const t = useText(TEXT);
  const labels = useText(DAMAGE_CLASS_LABELS);
  return [
    { value: "all", label: t.all },
    ...(["physical", "special", "status"] as const).map((value) => {
      const { Icon } = DAMAGE_CLASS[value];
      return {
        value,
        label: (
          <>
            <Icon className="size-3 max-[380px]:hidden" />
            {labels[value]}
          </>
        ),
      };
    }),
  ];
}

export function DamageClassTag({
  damageClass,
  compact = false,
  className,
}: {
  damageClass: DamageClass;
  compact?: boolean;
  className?: string;
}) {
  const { color, Icon } = DAMAGE_CLASS[damageClass];
  const label = useText(DAMAGE_CLASS_LABELS)[damageClass];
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
