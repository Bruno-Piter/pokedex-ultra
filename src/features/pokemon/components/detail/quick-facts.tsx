import { Ruler, Sigma, Sparkle, Weight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { PokemonSummary } from "@/features/pokemon/hooks/use-pokemon-detail";
import { formatHeight, formatWeight } from "@/features/pokemon/utils/format";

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
    <div className="glass-panel flex min-w-0 flex-col items-center gap-0.5 rounded-2xl px-1 py-2 text-center">
      <span className="flex items-center gap-1 text-[10px] font-semibold text-muted-foreground sm:text-xs">
        <Icon className="size-3 text-primary sm:size-3.5" />
        {label}
      </span>
      <span className="flex h-6 items-center font-heading text-[15px] leading-none font-bold tabular-nums sm:text-lg">
        {value}
      </span>
    </div>
  );
}

export function QuickFacts({ summary }: { summary: PokemonSummary }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      <Fact icon={Ruler} label="Height" value={formatHeight(summary.height)} />
      <Fact icon={Weight} label="Weight" value={formatWeight(summary.weight)} />
      <Fact icon={Sigma} label="BST" value={String(summary.bst)} />
      <Fact
        icon={Sparkle}
        label="Base EXP"
        value={summary.baseExperience != null ? String(summary.baseExperience) : "—"}
      />
    </div>
  );
}
