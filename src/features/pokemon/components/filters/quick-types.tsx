"use client";

import { motion } from "framer-motion";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { MAX_TYPE_FILTERS } from "@/features/pokemon/utils/catalog-filters";
import { getTypeColor, POKEMON_TYPES } from "@/features/pokemon/utils/format";
import { TYPE_NAMES } from "@/features/pokemon/utils/type-names";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: { label: "Filter by type" },
  pt: { label: "Filtrar por tipo" },
  ja: { label: "タイプで絞り込む" },
});

type QuickTypesProps = {
  value: readonly string[];
  onChange: (types: string[]) => void;
  /** Types that can be picked together; picking one more replaces the oldest. */
  max?: number;
  className?: string;
};

/** One-tap type filter: a row of type symbols that scrolls sideways, edge to edge. */
export function QuickTypes({
  value,
  onChange,
  max = MAX_TYPE_FILTERS,
  className,
}: QuickTypesProps) {
  const t = useText(TEXT);
  const typeNames = useText(TYPE_NAMES);
  const toggle = (type: string) =>
    onChange(
      value.includes(type) ? value.filter((entry) => entry !== type) : [...value, type].slice(-max),
    );

  return (
    <div
      role="group"
      aria-label={t.label}
      className={cn(
        // Bleeds into the page padding, with the first symbol still on the page's left edge.
        "no-scrollbar mask-x-fade -mx-(--page-x) flex gap-2 overflow-x-auto px-[calc(var(--page-x)-2px)] py-1.5",
        className,
      )}
    >
      {POKEMON_TYPES.map((type) => {
        const active = value.includes(type);
        const dimmed = value.length > 0 && !active;
        return (
          <motion.button
            key={type}
            type="button"
            whileTap={{ scale: 0.86 }}
            animate={{ scale: active ? 1.08 : 1 }}
            transition={{ type: "spring", stiffness: 480, damping: 26 }}
            onClick={() => toggle(type)}
            aria-pressed={active}
            aria-label={typeNames[type]}
            title={typeNames[type]}
            className="flex w-11 shrink-0 flex-col items-center gap-1 rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            <span
              className={cn(
                "flex rounded-full transition-[box-shadow,opacity] duration-300",
                dimmed && "opacity-45",
              )}
              style={{
                boxShadow: active
                  ? `0 0 0 2.5px var(--background), 0 0 0 5px ${getTypeColor(type)}, 0 8px 20px -4px ${getTypeColor(type)}`
                  : undefined,
              }}
            >
              <TypeIcon type={type} className="size-10" />
            </span>
            <span
              className={cn(
                "text-[10px] leading-none font-medium",
                active ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {typeNames[type]}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
