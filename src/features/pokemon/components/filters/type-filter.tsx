"use client";

import { motion } from "framer-motion";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { MAX_TYPE_FILTERS } from "@/features/pokemon/utils/catalog-filters";
import {
  getTypeColor,
  getTypeLabelColors,
  POKEMON_TYPES,
} from "@/features/pokemon/utils/format";
import { TYPE_NAMES } from "@/features/pokemon/utils/type-names";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

type TypeFilterProps = {
  value: string[];
  onChange: (types: string[]) => void;
};

export function TypeFilter({ value, onChange }: TypeFilterProps) {
  const typeNames = useText(TYPE_NAMES);
  const full = value.length >= MAX_TYPE_FILTERS;

  const toggle = (type: string) => {
    if (value.includes(type)) onChange(value.filter((t) => t !== type));
    else if (!full) onChange([...value, type]);
  };

  return (
    <div className="grid grid-cols-3 gap-1.5">
      {POKEMON_TYPES.map((type) => {
        const active = value.includes(type);
        const disabled = !active && full;
        const color = getTypeColor(type);
        return (
          <motion.button
            key={type}
            type="button"
            whileTap={disabled ? undefined : { scale: 0.92 }}
            transition={{ type: "spring", stiffness: 500, damping: 28 }}
            onClick={() => toggle(type)}
            disabled={disabled}
            aria-pressed={active}
            className={cn(
              "flex h-10 min-w-0 items-center gap-1.5 rounded-full border pr-2 pl-1 text-xs font-semibold lg:h-9 lg:gap-1 lg:pr-1 lg:pl-0.75 lg:text-[11px] lg:tracking-tight transition-[background-color,border-color,opacity,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-ring",
              active
                ? "border-transparent"
                : "border-border bg-background/40 hover:bg-muted",
              disabled && "cursor-not-allowed opacity-40",
            )}
            style={
              active
                ? { ...getTypeLabelColors(type), boxShadow: `0 8px 18px -8px ${color}` }
                : undefined
            }
          >
            <TypeIcon type={type} className={cn("size-7 rounded-full lg:size-6", active && "ring-2 ring-white/70")} />
            <span className="truncate">{typeNames[type]}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
