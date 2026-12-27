"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { PokeballMark } from "@/components/brand/pokeball";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { BuildCard } from "@/features/champions/components/build-card";
import { LevelStats } from "@/features/champions/components/detail/level-stats";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { formatShare } from "@/features/champions/utils/format";
import { getBuilds } from "@/features/champions/utils/form-builds";
import { MAX_STAT_POINTS, TOTAL_STAT_POINTS } from "@/features/champions/utils/stats";
import { PanelSection } from "@/features/pokemon/components/detail/panel-section";
import { TypeDefenses } from "@/features/pokemon/components/detail/type-defenses";
import { StatBars } from "@/features/pokemon/components/stat-bars";

type PanelProps = { data: ChampionsData; pokemon: ChampionsPokemon };

function Abilities({ data, pokemon }: PanelProps) {
  // Usage counts the ability a Pokémon enters with, so megas have none.
  const usage = pokemon.kind === "mega" ? undefined : data.usage.get(pokemon.species);
  const shares = new Map(usage?.abilities.map(({ id, share }) => [id, share]));
  const abilities = pokemon.abilities
    .flatMap((id) => data.abilities.get(id) ?? [])
    .sort((a, b) => (shares.get(b.id) ?? 0) - (shares.get(a.id) ?? 0));

  return (
    <ul className="space-y-2">
      {abilities.map((ability) => {
        const share = shares.get(ability.id);
        return (
          <li key={ability.id}>
            <button
              type="button"
              onClick={() => openEntry("ability", ability.id)}
              className="w-full rounded-2xl bg-muted/60 px-3.5 py-3 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-bold">{ability.name}</span>
                {share ? (
                  <span className="font-heading text-xs font-bold text-primary tabular-nums">
                    {formatShare(share)}
                  </span>
                ) : null}
              </span>
              <span className="mt-1 block text-[13px] leading-snug text-pretty text-muted-foreground">
                {ability.description}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function OverviewPanel({ data, pokemon }: PanelProps) {
  const [build] = getBuilds(data, pokemon).toSorted((a, b) => b.count - a.count);

  return (
    <div className="space-y-4">
      {build ? (
        <section>
          <h2 className="mb-2.5 px-1 font-heading text-base font-bold sm:text-lg">
            Most popular build
          </h2>
          <BuildCard build={build} data={data} />
        </section>
      ) : null}

      <PanelSection title="Base stats">
        <StatBars stats={pokemon.stats} bst={pokemon.bst} />
      </PanelSection>

      <PanelSection
        title="Stats in battle"
        description={`Everyone fights at level 50. Each stat takes up to ${MAX_STAT_POINTS} stat points, ${TOTAL_STAT_POINTS} in total.`}
      >
        <LevelStats stats={pokemon.stats} />
      </PanelSection>

      <PanelSection title={pokemon.abilities.length > 1 ? "Abilities" : "Ability"}>
        <Abilities data={data} pokemon={pokemon} />
      </PanelSection>

      <PanelSection title="Type matchups">
        <TypeDefenses types={pokemon.types} />
      </PanelSection>

      <Link
        href={`/pokemon/${pokemon.pokemonId}`}
        transitionTypes={["nav-forward"]}
        className="glass-panel flex items-center gap-3 rounded-3xl p-3.5 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring"
      >
        <PokeballMark className="size-10 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">Open in the Pokédex</span>
          <span className="block text-xs text-muted-foreground">
            Evolutions, profile and moves from every game
          </span>
        </span>
        <ChevronRight className="size-5 text-muted-foreground" />
      </Link>
    </div>
  );
}
