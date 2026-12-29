"use client";

import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: { title: "In detail" },
  pt: { title: "Em detalhes" },
  ja: { title: "くわしい効果" },
});

type DetailLinesProps = {
  /** One fact in each line. */
  text: string;
  /** About where the text comes from or applies. */
  note?: string;
  className?: string;
};

/** The exact rules of a move, ability or item, one by one. */
export function DetailLines({ text, note, className }: DetailLinesProps) {
  const t = useText(TEXT);
  return (
    <div className={className}>
      <p className="font-heading text-xs font-bold text-primary">{t.title}</p>
      <ul className="mt-1.5 space-y-1.5 text-[13px] leading-relaxed">
        {text.split("\n").map((line) => (
          <li
            key={line}
            className={cn(
              "relative pl-3.5 text-pretty",
              "before:absolute before:top-[0.62em] before:left-0 before:size-1.5 before:rounded-full before:bg-primary/50",
            )}
          >
            {line}
          </li>
        ))}
      </ul>
      {note ? <p className="mt-2 text-[11px] text-pretty text-muted-foreground">{note}</p> : null}
    </div>
  );
}
