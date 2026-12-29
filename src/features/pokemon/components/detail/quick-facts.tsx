"use client";

import { Ruler, Sigma, Sparkle, Weight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { PokemonSummary } from "@/features/pokemon/hooks/use-pokemon-detail";
import { formatHeight, formatWeight } from "@/features/pokemon/utils/format";
import { defineText } from "@/lib/i18n/language";
import { useLanguage } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: { height: "Height", weight: "Weight", total: "BST", exp: "Base EXP" },
  pt: { height: "Altura", weight: "Peso", total: "Total", exp: "EXP base" },
  ja: { height: "高さ", weight: "重さ", total: "合計", exp: "基礎経験値" },
});

/** Small tile with a label and one value, for the row below the hero. */
export function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="glass-panel flex min-w-0 flex-col items-center gap-0.5 rounded-2xl px-0.5 py-2 text-center whitespace-nowrap">
      <span className="flex items-center gap-1 text-[10px] font-semibold text-muted-foreground sm:text-xs">
        <Icon className="size-3 text-primary max-[379px]:hidden sm:size-3.5" />
        {label}
      </span>
      <span className="flex h-6 items-center font-heading text-[15px] leading-none font-bold tabular-nums max-[379px]:text-[13px] sm:text-lg">
        {value}
      </span>
    </div>
  );
}

export function QuickFacts({ summary }: { summary: PokemonSummary }) {
  const [language] = useLanguage();
  const t = TEXT[language];
  return (
    <div className="grid grid-cols-4 gap-2 max-[379px]:gap-1.5">
      <Fact icon={Ruler} label={t.height} value={formatHeight(summary.height, language)} />
      <Fact icon={Weight} label={t.weight} value={formatWeight(summary.weight, language)} />
      <Fact icon={Sigma} label={t.total} value={String(summary.bst)} />
      <Fact
        icon={Sparkle}
        label={t.exp}
        value={summary.baseExperience != null ? String(summary.baseExperience) : "—"}
      />
    </div>
  );
}
