"use client";

import { describeEffects, type EffectTone } from "@/features/pokemon/utils/move-effects";
import type { MoveEffects } from "@/lib/data/details";
import { useLanguage } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TONES: Record<EffectTone, string> = {
  up: "bg-success/15 text-success",
  down: "bg-destructive/12 text-destructive",
  neutral: "bg-primary/12 text-primary",
};

/** What a move does besides damage, in short chips: "Attack +2 · 2×". */
export function EffectFacts({ effects, className }: { effects: MoveEffects; className?: string }) {
  const [language] = useLanguage();
  return (
    <ul className={cn("flex flex-wrap gap-1.5 text-xs font-bold", className)}>
      {describeEffects(effects, language).map(({ text, tone }) => (
        <li key={text} className={cn("rounded-full px-2.5 py-1 tabular-nums", TONES[tone])}>
          {text}
        </li>
      ))}
    </ul>
  );
}
