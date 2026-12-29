"use client";

import { ArrowDownWideNarrow, ArrowUpNarrowWide } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: { sort: "Sort by", reverse: "Reverse order" },
  pt: { sort: "Ordenar por", reverse: "Inverter a ordem" },
  ja: { sort: "並び順", reverse: "順序を逆にする" },
});

type SortSelectProps<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Leave both out when the order can't be flipped. */
  reversed?: boolean;
  onReverse?: (reversed: boolean) => void;
};

/** Sort picker with a button that flips the order. */
export function SortSelect<T extends string>({
  options,
  value,
  onChange,
  reversed = false,
  onReverse,
}: SortSelectProps<T>) {
  const t = useText(TEXT);
  const Icon = reversed ? ArrowUpNarrowWide : ArrowDownWideNarrow;
  return (
    <div className="flex items-center gap-1.5">
      <Select
        value={value}
        onValueChange={(next) => {
          if (next) onChange(next as T);
        }}
        items={options}
      >
        <SelectTrigger
          aria-label={t.sort}
          className="h-10 min-w-24 rounded-xl bg-card/80 px-3 font-semibold sm:min-w-32 data-[size=default]:h-10"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end" alignItemWithTrigger={false} className="rounded-xl p-1">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className="py-2">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {onReverse ? (
        <button
          type="button"
          onClick={() => onReverse(!reversed)}
          aria-pressed={reversed}
          aria-label={t.reverse}
          title={t.reverse}
          className="flex size-10 items-center justify-center rounded-xl border border-input bg-card/80 text-primary transition-[background-color,scale] outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring active:scale-92"
        >
          <Icon className="size-4.5" />
        </button>
      ) : null}
    </div>
  );
}
