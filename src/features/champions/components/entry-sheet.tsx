"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Sheet } from "@/components/ui/sheet";
import { useGameText } from "@/features/pokemon/hooks/use-game-text";
import type {
  ChampionsAbility,
  ChampionsData,
  ChampionsItem,
  ChampionsMove,
  ChampionsPokemon,
  EntryUsage,
} from "@/lib/data/champions";
import { ItemSprite } from "@/features/champions/components/item-sprite";
import { PokemonTile } from "@/features/champions/components/pokemon-tile";
import { closeEntry, useEntrySheet } from "@/features/champions/state/entry-sheet";
import { MOVE_FLAG_LABELS, MOVE_TARGET_LABELS } from "@/features/champions/utils/move-labels";
import { DamageClassTag } from "@/features/pokemon/components/damage-class";
import { TypeBadge } from "@/features/pokemon/components/type-badge";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    showAll: (count: number) => `Show all ${count}`,
    notSeen: "Not seen in tournaments this season.",
    usedBy: "Used by",
    usedByNote: "Share of each Pokémon's tournament teams that bring it.",
    power: "Power",
    accuracy: "Accuracy",
    priority: "Priority",
    learners: "Can learn it",
    mega: "Mega Evolution",
    holders: "Pokémon with this ability",
    heldItem: "Held item",
    ability: "Ability",
  },
  pt: {
    showAll: (count) => `Mostrar todos (${count})`,
    notSeen: "Não apareceu em torneios nesta temporada.",
    usedBy: "Quem usa",
    usedByNote: "Parte dos times de torneio de cada Pokémon que leva isto.",
    power: "Poder",
    accuracy: "Precisão",
    priority: "Prioridade",
    learners: "Quem pode aprender",
    mega: "Megaevolução",
    holders: "Pokémon com esta habilidade",
    heldItem: "Item segurado",
    ability: "Habilidade",
  },
  ja: {
    showAll: (count) => `${count}件すべて表示`,
    notSeen: "今シーズンの大会では使われていません。",
    usedBy: "使うポケモン",
    usedByNote: "それぞれのポケモンの大会チームのうち、これを使った割合。",
    power: "威力",
    accuracy: "命中",
    priority: "優先度",
    learners: "覚えるポケモン",
    mega: "メガシンカ",
    holders: "この特性を持つポケモン",
    heldItem: "持ち物",
    ability: "特性",
  },
});

const FIRST_TILES = 8;

function Heading({ children, count }: { children: ReactNode; count?: number }) {
  return (
    <h3 className="mb-2.5 flex items-center gap-2 font-heading text-sm font-bold">
      {children}
      {count !== undefined ? (
        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground tabular-nums">
          {count}
        </span>
      ) : null}
    </h3>
  );
}

function TileGrid({
  entries,
}: {
  entries: { pokemon: ChampionsPokemon; caption?: string }[];
}) {
  const t = useText(TEXT);
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? entries : entries.slice(0, FIRST_TILES);
  return (
    <>
      <div className="grid grid-cols-4 gap-2" onClickCapture={closeOnLink}>
        {visible.map(({ pokemon, caption }) => (
          <PokemonTile key={pokemon.id} pokemon={pokemon} caption={caption} />
        ))}
      </div>
      {entries.length > visible.length ? (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-2 h-9 w-full rounded-xl text-xs font-bold text-primary transition-colors hover:bg-primary/10"
        >
          {t.showAll(entries.length)}
        </button>
      ) : null}
    </>
  );
}

/** The sheet lives in the page being left, so it has to close with it. */
function closeOnLink(event: React.MouseEvent) {
  if ((event.target as HTMLElement).closest("a")) closeEntry();
}

/** Pokémon that use the entry the most, with how often each one brings it. */
function useTopUsers(data: ChampionsData, usage: EntryUsage | undefined) {
  const format = useFormat();
  return useMemo(
    () =>
      (usage?.users ?? [])
        .flatMap(({ id, count }) => {
          const pokemon = data.byId.get(id);
          const teams = data.usage.get(id)?.count;
          return pokemon && teams ? [{ pokemon, share: count / teams }] : [];
        })
        .map(({ pokemon, share }) => ({ pokemon, caption: format.share(share) })),
    [data, usage, format],
  );
}

function Users({ data, usage }: { data: ChampionsData; usage: EntryUsage | undefined }) {
  const t = useText(TEXT);
  const users = useTopUsers(data, usage);
  if (users.length === 0) {
    return <p className="text-sm text-muted-foreground">{t.notSeen}</p>;
  }
  return (
    <section>
      <Heading>{t.usedBy}</Heading>
      <TileGrid entries={users} />
      <p className="mt-2 text-[11px] text-muted-foreground">
        {t.usedByNote}
      </p>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-muted/70 px-1 py-2.5 text-center">
      <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-heading text-lg leading-none font-bold tabular-nums">{value}</p>
    </div>
  );
}

function MoveDetails({ move, data }: { move: ChampionsMove; data: ChampionsData }) {
  const t = useText(TEXT);
  const targets = useText(MOVE_TARGET_LABELS);
  const flagLabels = useText(MOVE_FLAG_LABELS);
  const translate = useGameText();
  const learners = useMemo(
    () =>
      data.list
        .filter((pokemon) => pokemon.kind === "pokemon" && pokemon.moves.includes(move.id))
        .sort((a, b) => (data.usage.get(b.id)?.usage ?? 0) - (data.usage.get(a.id)?.usage ?? 0))
        .map((pokemon) => ({ pokemon })),
    [data, move.id],
  );
  const flags = move.flags.flatMap((flag) => flagLabels[flag] ?? []);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="grid grid-cols-4 gap-2">
          <Stat label={t.power} value={move.power ? String(move.power) : "—"} />
          <Stat label={t.accuracy} value={move.accuracy ? `${move.accuracy}%` : "—"} />
          <Stat label="PP" value={String(move.pp)} />
          <Stat
            label={t.priority}
            value={move.priority > 0 ? `+${move.priority}` : String(move.priority)}
          />
        </div>
        <p className="text-[15px] leading-relaxed text-pretty">{translate(move.description)}</p>
        <div className="flex flex-wrap gap-1.5 text-xs font-medium">
          {[targets[move.target], ...flags].filter(Boolean).map((label) => (
            <span key={label} className="rounded-full bg-muted px-2.5 py-1">
              {label}
            </span>
          ))}
        </div>
      </div>
      <Users data={data} usage={data.moveUsage.get(move.id)} />
      <section>
        <Heading count={learners.length}>{t.learners}</Heading>
        <TileGrid entries={learners} />
      </section>
    </div>
  );
}

function ItemDetails({ item, data }: { item: ChampionsItem; data: ChampionsData }) {
  const t = useText(TEXT);
  const translate = useGameText();
  const megas = Object.values(item.megaStone ?? {}).flatMap((id) => data.byId.get(id) ?? []);
  return (
    <div className="space-y-6">
      <p className="text-[15px] leading-relaxed text-pretty">{translate(item.description)}</p>
      {megas.length > 0 ? (
        <section>
          <Heading>{t.mega}</Heading>
          <TileGrid entries={megas.map((pokemon) => ({ pokemon }))} />
        </section>
      ) : null}
      <Users data={data} usage={data.itemUsage.get(item.id)} />
    </div>
  );
}

function AbilityDetails({ ability, data }: { ability: ChampionsAbility; data: ChampionsData }) {
  const t = useText(TEXT);
  const translate = useGameText();
  const holders = useMemo(
    () =>
      data.list
        .filter((pokemon) => pokemon.abilities.includes(ability.id))
        .map((pokemon) => ({ pokemon })),
    [data, ability.id],
  );
  return (
    <div className="space-y-6">
      <p className="text-[15px] leading-relaxed text-pretty">{translate(ability.description)}</p>
      <Users data={data} usage={data.abilityUsage.get(ability.id)} />
      <section>
        <Heading count={holders.length}>{t.holders}</Heading>
        <TileGrid entries={holders} />
      </section>
    </div>
  );
}

/** Bottom sheet opened from any move, item or ability on the Champions screens. */
export function EntrySheet({ data }: { data: ChampionsData }) {
  const t = useText(TEXT);
  const { open, entry } = useEntrySheet();
  // Leaving the page by other means (back gesture, dock) also closes it.
  useEffect(() => closeEntry, []);

  const move = entry?.kind === "move" ? data.moves.get(entry.id) : undefined;
  const item = entry?.kind === "item" ? data.items.get(entry.id) : undefined;
  const ability = entry?.kind === "ability" ? data.abilities.get(entry.id) : undefined;
  const found = move ?? item ?? ability;

  return (
    <Sheet
      open={open && found !== undefined}
      onOpenChange={(next) => {
        if (!next) closeEntry();
      }}
      title={found?.name ?? ""}
      media={
        move ? (
          <TypeIcon type={move.type} className="size-11" />
        ) : item ? (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-muted">
            <ItemSprite item={item} className="size-9" />
          </span>
        ) : null
      }
      description={
        move ? (
          <span className="flex items-center gap-1.5 pt-0.5">
            <TypeBadge type={move.type} size="sm" />
            <DamageClassTag damageClass={move.category} />
          </span>
        ) : item ? (
          item.megaStone ? "Mega Stone" : t.heldItem
        ) : (
          t.ability
        )
      }
    >
      <div key={found?.id}>
        {move ? <MoveDetails move={move} data={data} /> : null}
        {item ? <ItemDetails item={item} data={data} /> : null}
        {ability ? <AbilityDetails ability={ability} data={data} /> : null}
      </div>
    </Sheet>
  );
}
