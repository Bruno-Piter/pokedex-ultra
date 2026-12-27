"use client";

import type { ChampionsData } from "@/lib/data/champions";
import { ChampionsPage } from "@/features/champions/components/champions-page";
import { DataNav } from "@/features/champions/components/data/data-nav";
import { ItemSprite } from "@/features/champions/components/item-sprite";
import { openEntry, type EntryKind } from "@/features/champions/state/entry-sheet";
import { EFFECT_GROUPS, type Effect } from "@/features/champions/utils/effects";
import { TypeBadge } from "@/features/pokemon/components/type-badge";
import { TypeIcon } from "@/features/pokemon/components/type-icon";

function SourceChip({ kind, id, data }: { kind: EntryKind; id: string; data: ChampionsData }) {
  const move = kind === "move" ? data.moves.get(id) : undefined;
  const item = kind === "item" ? data.items.get(id) : undefined;
  const entry = move ?? item ?? data.abilities.get(id);
  if (!entry) return null;
  return (
    <button
      type="button"
      onClick={() => openEntry(kind, id)}
      className="flex h-8 items-center gap-1.5 rounded-full bg-muted px-3 text-xs font-semibold transition-[background-color,scale] outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring active:scale-95"
    >
      {move ? <TypeIcon type={move.type} className="-ml-1.5 size-5" /> : null}
      {item ? <ItemSprite item={item} className="-ml-1.5 size-5" /> : null}
      {entry.name}
    </button>
  );
}

function EffectCard({ effect, data }: { effect: Effect; data: ChampionsData }) {
  const { name, icon: Icon, color, text, before, immune, sources } = effect;
  return (
    <article
      className="glass-panel flex flex-col rounded-3xl p-4"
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
        <h3 className="min-w-0 flex-1 font-heading text-base leading-tight font-bold">{name}</h3>
        {before ? (
          <span className="shrink-0 rounded-full bg-primary px-2.5 py-1 text-[11px] leading-none font-bold text-primary-foreground">
            Changed
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-pretty">{text}</p>
      {before ? (
        <p className="mt-1.5 text-xs text-muted-foreground">In Scarlet and Violet: {before}.</p>
      ) : null}
      {immune ? (
        <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span className="mr-0.5">No effect on</span>
          {immune.map((type) => (
            <TypeBadge key={type} type={type} size="sm" />
          ))}
        </p>
      ) : null}
      {sources ? (
        <div className="mt-auto flex flex-wrap gap-1.5 pt-3.5">
          {sources.map(([kind, id]) => (
            <SourceChip key={`${kind}:${id}`} kind={kind} id={id} data={data} />
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function EffectsView() {
  return (
    <ChampionsPage
      toolbar={
        <>
          <h1 className="sr-only">Battle effects in Pokémon Champions</h1>
          <DataNav />
          <nav
            aria-label="Kinds of effect"
            className="no-scrollbar -mx-(--page-x) flex gap-1.5 overflow-x-auto px-(--page-x) pb-4"
          >
            {EFFECT_GROUPS.map(({ id, title }) => (
              <a
                key={id}
                href={`#${id}`}
                className="flex h-9 shrink-0 items-center rounded-full border border-border bg-card/80 px-3.5 text-xs font-semibold transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
              >
                {title}
              </a>
            ))}
          </nav>
        </>
      }
    >
      {(data) => (
        <div className="space-y-9">
          {EFFECT_GROUPS.map(({ id, title, note, effects }) => (
            <section key={id} id={id} className="scroll-mt-[calc(var(--header-h,4rem)+1rem)]">
              <h2 className="font-heading text-xl font-extrabold tracking-tight">{title}</h2>
              <p className="mt-0.5 mb-3 text-sm text-pretty text-muted-foreground">{note}</p>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {effects.map((effect) => (
                  <EffectCard key={effect.name} effect={effect} data={data} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </ChampionsPage>
  );
}
