"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { DetailLines } from "@/features/pokemon/components/detail-lines";
import { useDetails } from "@/features/pokemon/hooks/use-details";
import { useGameText } from "@/features/pokemon/hooks/use-game-text";
import { titleCase } from "@/features/pokemon/utils/format";
import type { AbilityInfo } from "@/lib/data/catalog";
import { toShowdownId } from "@/lib/data/battle-data";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    hidden: "Hidden",
    noDescription: "No description available.",
    loading: "Loading…",
    more: "How it works",
    less: "Show less",
    note: "As in the latest games.",
  },
  pt: {
    hidden: "Oculta",
    noDescription: "Sem descrição disponível.",
    loading: "Carregando…",
    more: "Como funciona",
    less: "Mostrar menos",
    note: "Como nos jogos mais recentes.",
  },
  ja: {
    hidden: "隠れ特性",
    noDescription: "説明はありません。",
    loading: "読み込み中…",
    more: "くわしく見る",
    less: "閉じる",
    note: "最新のゲームでの効果です。",
  },
});

function AbilityDetails({ slug }: { slug: string }) {
  const t = useText(TEXT);
  const details = useDetails();
  const id = toShowdownId(slug);
  const text = details?.abilities[id] ?? details?.fields[id];
  if (!details) return <Skeleton className="h-16 w-full rounded-xl" />;
  return text ? <DetailLines text={text} note={t.note} /> : null;
}

type AbilityCardProps = {
  slug: string;
  hidden: boolean;
  /** Undefined while the catalog loads. */
  info: AbilityInfo | undefined;
  loading: boolean;
};

/** An ability in a few words, with its exact rules a tap away. */
export function AbilityCard({ slug, hidden, info, loading }: AbilityCardProps) {
  const t = useText(TEXT);
  const translate = useGameText();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="rounded-2xl bg-muted/60 px-4 py-3">
      <p className="flex items-center gap-2 font-heading font-bold">
        {info?.name ?? titleCase(slug)}
        {hidden ? (
          <span className="rounded-full bg-primary px-2 py-0.5 font-sans text-[10px] font-bold text-primary-foreground">
            {t.hidden}
          </span>
        ) : null}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {translate(info?.effect) ?? (loading ? t.loading : t.noDescription)}
      </p>
      {info?.detailed ? (
        <>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls={panelId}
            className="-mx-2 mt-1 -mb-1 flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-bold text-primary outline-none transition-colors hover:bg-primary/10 focus-visible:ring-3 focus-visible:ring-ring"
          >
            {open ? t.less : t.more}
            <ChevronDown className={cn("size-3.5 transition-transform duration-300", open && "rotate-180")} />
          </button>
          <AnimatePresence initial={false}>
            {open ? (
              <motion.div
                id={panelId}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="pt-2 pb-1">
                  <AbilityDetails slug={slug} />
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </>
      ) : null}
    </div>
  );
}
