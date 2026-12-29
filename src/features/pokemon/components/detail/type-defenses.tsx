"use client";

import { motion } from "framer-motion";
import { ShieldAlert, ShieldCheck, ShieldOff } from "lucide-react";
import type { ReactNode } from "react";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import {
  formatMultiplier,
  groupTypeDefenses,
  type TypeDefenseEntry,
} from "@/features/pokemon/utils/type-effectiveness";
import { getTypeLabelColors } from "@/features/pokemon/utils/format";
import { TYPE_NAMES } from "@/features/pokemon/utils/type-names";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    weak: "Weak to",
    noWeak: "No weaknesses.",
    resists: "Resists",
    noResist: "No resistances.",
    immune: "Immune to",
    note: "Damage taken from each attacking type. Abilities (like Levitate) aren't included.",
  },
  pt: {
    weak: "Fraco contra",
    noWeak: "Nenhuma fraqueza.",
    resists: "Resiste a",
    noResist: "Nenhuma resistência.",
    immune: "Imune a",
    note: "Dano sofrido de cada tipo de ataque. Habilidades (como Levitate) não entram na conta.",
  },
  ja: {
    weak: "弱点",
    noWeak: "弱点はありません。",
    resists: "いまひとつ",
    noResist: "いまひとつのタイプはありません。",
    immune: "効果なし",
    note: "攻撃を受けるときのダメージの倍率です。ふゆうなどの特性は含みません。",
  },
});

function DefenseChip({ entry, index }: { entry: TypeDefenseEntry; index: number }) {
  const typeNames = useText(TYPE_NAMES);
  const strong = entry.multiplier >= 4 || entry.multiplier === 0.25;
  const { background, color } = getTypeLabelColors(entry.type);
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.03, type: "spring", stiffness: 420, damping: 24 }}
      className="inline-flex h-8 items-center gap-1.5 rounded-full pr-1 pl-1 text-xs font-bold"
      style={{ background, color }}
    >
      <TypeIcon type={entry.type} className="size-6 rounded-full ring-1 ring-white/35" />
      {typeNames[entry.type]}
      <span
        className={cn(
          "ml-0.5 flex h-6 min-w-8 items-center justify-center rounded-full bg-black/35 px-1.5 font-heading text-white tabular-nums",
          strong && "bg-white text-black",
        )}
      >
        {formatMultiplier(entry.multiplier)}
      </span>
    </motion.span>
  );
}

/** Titled row of type chips with their multipliers. */
export function MatchupGroup({
  icon,
  title,
  entries,
  empty,
  tone,
}: {
  icon: ReactNode;
  title: string;
  entries: TypeDefenseEntry[];
  /** Shown when there are no entries. */
  empty: string;
  /** Text color class of the title. */
  tone: string;
}) {
  return (
    <div className="space-y-2">
      <p className={cn("flex items-center gap-1.5 text-[13px] font-bold", tone)}>
        {icon}
        {title}
        <span className="text-muted-foreground">({entries.length})</span>
      </p>
      {entries.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {entries.map((entry, index) => (
            <DefenseChip key={entry.type} entry={entry} index={index} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{empty}</p>
      )}
    </div>
  );
}

export function TypeDefenses({ types }: { types: readonly string[] }) {
  const t = useText(TEXT);
  const groups = groupTypeDefenses(types);

  return (
    <div className="space-y-4">
      <MatchupGroup
        icon={<ShieldAlert className="size-3.5" />}
        title={t.weak}
        entries={groups.weak}
        empty={t.noWeak}
        tone="text-destructive"
      />
      <MatchupGroup
        icon={<ShieldCheck className="size-3.5" />}
        title={t.resists}
        entries={groups.resistant}
        empty={t.noResist}
        tone="text-success"
      />
      {groups.immune.length > 0 ? (
        <MatchupGroup
          icon={<ShieldOff className="size-3.5" />}
          title={t.immune}
          entries={groups.immune}
          empty=""
          tone="text-primary"
        />
      ) : null}
      <p className="text-[11px] text-muted-foreground">
        {t.note}
      </p>
    </div>
  );
}
