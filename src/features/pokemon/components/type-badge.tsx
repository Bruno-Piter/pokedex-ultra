"use client";

import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { getTypeColor, getTypeLabelColors } from "@/features/pokemon/utils/format";
import { TYPE_NAMES } from "@/features/pokemon/utils/type-names";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

type TypeBadgeProps = {
  type: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZES = {
  sm: "h-5 gap-1 pr-2 pl-0.5 text-[10px]",
  md: "h-6 gap-1.5 pr-2.5 pl-0.5 text-[11px]",
  lg: "h-8 gap-2 pr-3.5 pl-1 text-[13px]",
};

const ICON_SIZES = { sm: "size-4", md: "size-5", lg: "size-6" };

/** Type name with its symbol, in the type's color. */
export function TypeBadge({ type, size = "md", className }: TypeBadgeProps) {
  const typeNames = useText(TYPE_NAMES);
  const { background, color } = getTypeLabelColors(type);
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full font-bold tracking-wide ring-1 ring-white/20 ring-inset",
        SIZES[size],
        className,
      )}
      style={{ background, color }}
    >
      <TypeIcon type={type} className={cn(ICON_SIZES[size], "rounded-full ring-1 ring-white/35")} background={getTypeColor(type)} />
      {typeNames[type] ?? type}
    </span>
  );
}
