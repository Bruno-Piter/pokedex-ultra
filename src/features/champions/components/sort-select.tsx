"use client";

import { ArrowDownWideNarrow, ArrowUpNarrowWide } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
          aria-label="Sort by"
          className="h-10 min-w-32 rounded-xl bg-card/80 px-3 font-semibold data-[size=default]:h-10"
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
          aria-label="Reverse order"
          title="Reverse order"
          className="flex size-10 items-center justify-center rounded-xl border border-input bg-card/80 text-primary transition-[background-color,scale] outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring active:scale-92"
        >
          <Icon className="size-4.5" />
        </button>
      ) : null}
    </div>
  );
}
