"use client";

import { motion } from "framer-motion";
import { GENERATION_RANGES, getGenerationLabel, getRegionName } from "@/features/pokemon/utils/format";
import { useLanguage } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

type GenerationFilterProps = {
  value: number | null;
  onChange: (generation: number | null) => void;
};

export function GenerationFilter({ value, onChange }: GenerationFilterProps) {
  const [language] = useLanguage();
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {GENERATION_RANGES.map((range) => {
        const active = value === range.gen;
        return (
          <motion.button
            key={range.gen}
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => onChange(active ? null : range.gen)}
            aria-pressed={active}
            title={getGenerationLabel(range.gen, language)}
            className={cn(
              "flex h-12 flex-col items-center justify-center rounded-xl border text-xs transition-colors",
              active
                ? "border-primary/50 bg-primary text-primary-foreground shadow-md shadow-primary/25"
                : "border-border/70 bg-background/40 hover:border-border hover:bg-muted/60",
            )}
          >
            <span className="font-bold">{getGenerationLabel(range.gen, language, true)}</span>
            <span
              className={cn(
                "text-[10px]",
                active ? "text-primary-foreground/80" : "text-muted-foreground",
              )}
            >
              {getRegionName(range.region, language)}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
