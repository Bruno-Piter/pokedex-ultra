"use client";

import type { ChampionsData } from "@/lib/data/champions";
import { ItemSprite } from "@/features/champions/components/item-sprite";
import { openEntry, type EntryKind } from "@/features/champions/state/entry-sheet";
import type { Effect } from "@/features/champions/utils/effects";
import { TypeBadge } from "@/features/pokemon/components/type-badge";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { defineText } from "@/lib/i18n/language";
import { useLanguage } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    changed: "Changed",
    before: (rule: string) => `In Scarlet and Violet: ${rule}.`,
    immune: "No effect on",
    combos: "Goes well with",
  },
  pt: {
    changed: "Mudou",
    before: (rule) => `Em Scarlet e Violet: ${rule}.`,
    immune: "Não afeta",
    combos: "Combina com",
  },
  ja: {
    changed: "変更",
    before: (rule) => `スカーレット・バイオレットでは：${rule}。`,
    immune: "効かないタイプ",
    combos: "相性のいい技・特性・道具",
  },
});

type SourceProps = { kind: EntryKind; id: string; data: ChampionsData };

function useSource({ kind, id, data }: SourceProps) {
  const move = kind === "move" ? data.moves.get(id) : undefined;
  const item = kind === "item" ? data.items.get(id) : undefined;
  const entry = move ?? item ?? data.abilities.get(id);
  if (!entry) return null;
  return {
    name: entry.name,
    icon: move ? (
      <TypeIcon type={move.type} className="-ml-1.5 size-5" />
    ) : item ? (
      <ItemSprite item={item} className="-ml-1.5 size-5" />
    ) : null,
  };
}

const CHIP =
  "flex min-h-8 items-center gap-1.5 rounded-full bg-muted px-3 text-xs font-semibold transition-[background-color,scale] outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring active:scale-95";

function SourceChip(props: SourceProps) {
  const source = useSource(props);
  if (!source) return null;
  return (
    <button type="button" onClick={() => openEntry(props.kind, props.id)} className={CHIP}>
      {source.icon}
      {source.name}
    </button>
  );
}

/** A move, ability or item with what the effect does to it. */
function ComboRow({ what, ...props }: SourceProps & { what: string }) {
  const source = useSource(props);
  if (!source) return null;
  return (
    <li className="flex items-start gap-2 text-xs">
      <button
        type="button"
        onClick={() => openEntry(props.kind, props.id)}
        className={cn(CHIP, "shrink-0")}
      >
        {source.icon}
        {source.name}
      </button>
      <span className="pt-2 leading-snug text-pretty text-muted-foreground">{what}</span>
    </li>
  );
}

type EffectCardProps = {
  effect: Effect;
  data: ChampionsData;
  /** What holds for the whole group, when the card is shown away from it. */
  note?: string;
  /** The entry the card is shown in, which doesn't need a link to itself. */
  current?: { kind: EntryKind; id: string };
  className?: string;
};

/** A battle effect: what it does, what causes it and what works well with it. */
export function EffectCard({ effect, data, note, current, className }: EffectCardProps) {
  const [language] = useLanguage();
  const t = TEXT[language];
  const { name, icon: Icon, color, text, before, immune, sources, combos } = effect;
  const links = sources?.filter(([kind, id]) => kind !== current?.kind || id !== current.id);
  return (
    <article
      className={cn("flex flex-col rounded-3xl p-4", className)}
      style={{ "--t1": color } as React.CSSProperties}
    >
      <div className="flex items-center gap-3">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-2xl text-white"
          style={{
            background: `linear-gradient(150deg, color-mix(in oklab, ${color}, white 22%), ${color} 65%)`,
          }}
        >
          <Icon className="size-5" />
        </span>
        <h3 className="min-w-0 flex-1 font-heading text-base leading-tight font-bold">{name[language]}</h3>
        {before ? (
          <span className="shrink-0 rounded-full bg-primary px-2.5 py-1 text-[11px] leading-none font-bold text-primary-foreground">
            {t.changed}
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-pretty">{text[language]}</p>
      {note ? (
        <p className="mt-1.5 text-xs leading-relaxed text-pretty text-muted-foreground">{note}</p>
      ) : null}
      {before ? (
        <p className="mt-1.5 text-xs text-muted-foreground">{t.before(before[language])}</p>
      ) : null}
      {immune ? (
        <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span className="mr-0.5">{t.immune}</span>
          {immune.map((type) => (
            <TypeBadge key={type} type={type} size="sm" />
          ))}
        </p>
      ) : null}
      {combos ? (
        <div className="mt-3.5">
          <h4 className="text-xs font-bold">{t.combos}</h4>
          <ul className="mt-1.5 space-y-1">
            {combos.map(([kind, id, what]) => (
              <ComboRow key={`${kind}:${id}`} kind={kind} id={id} what={what[language]} data={data} />
            ))}
          </ul>
        </div>
      ) : null}
      {links && links.length > 0 ? (
        <div className="mt-auto flex flex-wrap gap-1.5 pt-3.5">
          {links.map(([kind, id]) => (
            <SourceChip key={`${kind}:${id}`} kind={kind} id={id} data={data} />
          ))}
        </div>
      ) : null}
    </article>
  );
}
