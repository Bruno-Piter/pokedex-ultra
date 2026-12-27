"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, UsersRound } from "lucide-react";
import { useId, useState } from "react";
import type { ChampionsData, Team, TeamSet } from "@/lib/data/champions";
import { ChampionsLink } from "@/features/champions/components/champions-link";
import { ItemSprite } from "@/features/champions/components/item-sprite";
import { MoveChip } from "@/features/champions/components/move-chip";
import { PokemonAvatar } from "@/features/champions/components/pokemon-tile";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { formatDate, formatPlacing } from "@/features/champions/utils/format";
import { getNature } from "@/features/champions/utils/stats";
import { cn } from "@/lib/utils";

const MEDALS: Record<number, string> = { 1: "#ffd43b", 2: "#ced6e6", 3: "#eea46c" };

/** The form shown for a team member: its Mega Evolution when it holds the stone. */
function shownForm(set: TeamSet, data: ChampionsData) {
  return data.byId.get(set.mega ?? set.species) ?? data.byId.get(set.species);
}

function SetDetails({ set, data }: { set: TeamSet; data: ChampionsData }) {
  const pokemon = shownForm(set, data);
  if (!pokemon) return null;
  const item = set.item ? data.items.get(set.item) : undefined;
  const ability = set.ability ? data.abilities.get(set.ability) : undefined;
  return (
    <li className="space-y-2.5 rounded-2xl bg-muted/60 p-3">
      <div className="flex items-center gap-3">
        <ChampionsLink
          pokemon={pokemon}
          aria-label={pokemon.name}
          className="shrink-0 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          <PokemonAvatar pokemon={pokemon} className="size-12" />
        </ChampionsLink>
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-sm font-bold">{pokemon.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {ability ? (
              <button
                type="button"
                onClick={() => openEntry("ability", ability.id)}
                className="underline decoration-border underline-offset-3 hover:text-foreground"
              >
                {ability.name}
              </button>
            ) : null}
            {ability && set.nature ? " · " : null}
            {set.nature ? getNature(set.nature).name : null}
          </p>
        </div>
        {item ? (
          <button
            type="button"
            onClick={() => openEntry("item", item.id)}
            aria-label={item.name}
            title={item.name}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card ring-1 ring-border outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95"
          >
            <ItemSprite item={item} />
          </button>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {set.moves.map((move) => (
          <MoveChip key={move} move={data.moves.get(move)} />
        ))}
      </div>
    </li>
  );
}

/** Tournament team: six Pokémon at a glance, full sets when opened. */
export function TeamCard({
  team,
  data,
  highlight,
}: {
  team: Team;
  data: ChampionsData;
  /** Species to point out. */
  highlight?: string;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const medal = MEDALS[team.placing];

  return (
    <article className="glass-panel overflow-hidden rounded-3xl">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="block w-full p-3.5 text-left transition-colors outline-none hover:bg-muted/40 focus-visible:bg-muted/60 sm:p-4"
      >
        <span className="flex items-center gap-3">
          <span
            className={cn(
              "flex h-11 min-w-11 shrink-0 items-center justify-center rounded-2xl px-1.5 font-heading text-sm font-black",
              medal ? "text-[#1d1408]" : "bg-muted text-muted-foreground",
            )}
            style={medal ? { background: medal } : undefined}
          >
            {formatPlacing(team.placing)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2">
              <span className="truncate font-heading text-[15px] font-bold">{team.player}</span>
              <span className="shrink-0 font-heading text-sm font-bold tabular-nums">
                <span className="text-success">{team.wins}</span>
                <span className="text-muted-foreground">–</span>
                <span className="text-destructive">{team.losses}</span>
                {team.ties > 0 ? <span className="text-muted-foreground">–{team.ties}</span> : null}
              </span>
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {team.tournament.name}
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              {formatDate(team.tournament.date)}
              <span aria-hidden>·</span>
              <UsersRound className="size-3" />
              {team.tournament.players} players
            </span>
          </span>
        </span>

        <span className="mt-3 flex items-center gap-1.5">
          <span className="grid min-w-0 flex-1 grid-cols-6 gap-1.5">
            {team.sets.map((set) => {
              const pokemon = shownForm(set, data);
              if (!pokemon) return null;
              return (
                <span key={set.species} className="relative block" title={pokemon.name}>
                  <PokemonAvatar
                    pokemon={pokemon}
                    className={cn(
                      "aspect-square size-auto w-full max-w-16",
                      highlight === set.species && "ring-3 ring-primary",
                    )}
                  />
                  <span className="absolute -right-0.5 -bottom-1 flex size-5 items-center justify-center rounded-full bg-popover ring-1 ring-border">
                    <ItemSprite
                      item={set.item ? data.items.get(set.item) : undefined}
                      className="size-4"
                    />
                  </span>
                  <span className="sr-only">{pokemon.name}</span>
                </span>
              );
            })}
          </span>
          <ChevronDown
            className={cn(
              "size-5 shrink-0 text-muted-foreground transition-transform duration-300",
              open && "rotate-180",
            )}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <ul className="grid gap-2 border-t border-border p-3 sm:grid-cols-2 sm:p-4">
              {team.sets.map((set) => (
                <SetDetails key={set.species} set={set} data={data} />
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </article>
  );
}
