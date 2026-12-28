import { Search } from "lucide-react";

/** Search field at the top of a picker sheet. */
export function PickerSearch({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <label className="relative mb-4 block">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={`${label}…`}
        aria-label={label}
        autoComplete="off"
        spellCheck={false}
        className="h-11 w-full rounded-2xl border border-border/70 bg-background/60 pr-3 pl-10 text-[15px] outline-none transition-[border-color,box-shadow] focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
      />
    </label>
  );
}
