"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useGameText } from "@/features/pokemon/hooks/use-game-text";
import type { AbilityInfo } from "@/lib/data/catalog";
import { titleCase } from "@/features/pokemon/utils/format";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: { hidden: "Hidden ability", noDescription: "No description available." },
  pt: { hidden: "Habilidade oculta", noDescription: "Sem descrição disponível." },
  ja: { hidden: "隠れ特性", noDescription: "説明はありません。" },
});

type AbilityTooltipProps = {
  name: string;
  hidden: boolean;
  info: AbilityInfo | undefined;
  className?: string;
};

/** Ability name with its description on hover/focus (desktop list). */
export function AbilityTooltip({ name, hidden, info, className }: AbilityTooltipProps) {
  const t = useText(TEXT);
  const translate = useGameText();
  const label = info?.name ?? titleCase(name);

  return (
    <Tooltip>
      <TooltipTrigger
        render={<span tabIndex={0} />}
        className={cn(
          "block w-fit max-w-full cursor-help truncate rounded-sm text-left decoration-dotted underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring",
          hidden && "text-muted-foreground",
          className,
        )}
      >
        {label}
        {hidden ? <span className="ml-1 text-[10px] font-semibold uppercase opacity-70">H</span> : null}
      </TooltipTrigger>
      <TooltipContent
        side="top"
        className="max-w-xs flex-col items-start gap-0 py-2 text-left leading-relaxed"
      >
        <p className="font-semibold">
          {label}
          {hidden ? <span className="ml-1.5 text-[10px] uppercase opacity-70">{t.hidden}</span> : null}
        </p>
        <p className="mt-1 opacity-90">{translate(info?.effect) ?? t.noDescription}</p>
      </TooltipContent>
    </Tooltip>
  );
}
