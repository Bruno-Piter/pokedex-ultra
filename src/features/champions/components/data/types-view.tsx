"use client";

import { motion } from "framer-motion";
import { CircleSlash, Swords, TrendingDown } from "lucide-react";
import { useMemo } from "react";
import type { ChampionsData } from "@/lib/data/champions";
import { createViewStore } from "@/lib/view-store";
import { ChampionsPage } from "@/features/champions/components/champions-page";
import { DataNav } from "@/features/champions/components/data/data-nav";
import { TypeChart } from "@/features/champions/components/data/type-chart";
import { PokemonTile } from "@/features/champions/components/pokemon-tile";
import { formatShare } from "@/features/champions/utils/format";
import { getPerformance } from "@/features/champions/utils/performance";
import { DEFAULT_LIST_FILTERS, filterChampions } from "@/features/champions/utils/pokemon-list";
import { PanelSection } from "@/features/pokemon/components/detail/panel-section";
import { MatchupGroup, TypeDefenses } from "@/features/pokemon/components/detail/type-defenses";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import {
  getTypeColor,
  POKEMON_TYPES,
  titleCase,
  type PokemonTypeName,
} from "@/features/pokemon/utils/format";
import { groupTypeCoverage } from "@/features/pokemon/utils/type-effectiveness";
import { cn } from "@/lib/utils";

const MAX_TYPES = 2;
const SHOWN_POKEMON = 8;

/** Chosen types, kept while the app is open. */
const typesView = createViewStore({ types: ["fire"] as PokemonTypeName[] });

function TypePicker({ value }: { value: readonly PokemonTypeName[] }) {
  const toggle = (type: PokemonTypeName) => {
    const next = value.includes(type)
      ? value.filter((entry) => entry !== type)
      : [...value, type].slice(-MAX_TYPES);
    if (next.length > 0) typesView.set({ types: next });
  };
  return (
    <div
      role="group"
      aria-label="Types"
      className="grid grid-cols-6 gap-x-1 gap-y-2.5 lg:grid-cols-9 xl:grid-cols-[repeat(18,minmax(0,1fr))]"
    >
      {POKEMON_TYPES.map((type) => {
        const active = value.includes(type);
        return (
          <motion.button
            key={type}
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={() => toggle(type)}
            aria-pressed={active}
            className="flex flex-col items-center gap-1.5 rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            <span
              className={cn(
                "flex rounded-full transition-[box-shadow,opacity] duration-300",
                !active && "opacity-55",
              )}
              style={{
                boxShadow: active
                  ? `0 0 0 2.5px var(--card), 0 0 0 5px ${getTypeColor(type)}`
                  : undefined,
              }}
            >
              <TypeIcon type={type} className="size-10" />
            </span>
            <span
              className={cn(
                "text-[11px] leading-none capitalize",
                active ? "font-bold" : "text-muted-foreground",
              )}
            >
              {type}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

function Attacking({ types }: { types: readonly PokemonTypeName[] }) {
  const { strong, weak, none } = groupTypeCoverage(types);
  return (
    <div className="space-y-4">
      <MatchupGroup
        icon={<Swords className="size-3.5" />}
        title="Strong against"
        entries={strong}
        empty="Not super effective on any type."
        tone="text-success"
      />
      <MatchupGroup
        icon={<TrendingDown className="size-3.5" />}
        title="Weak against"
        entries={weak}
        empty="No type resists it."
        tone="text-destructive"
      />
      {none.length > 0 ? (
        <MatchupGroup
          icon={<CircleSlash className="size-3.5" />}
          title="No effect on"
          entries={none}
          empty=""
          tone="text-muted-foreground"
        />
      ) : null}
      {types.length > 1 ? (
        <p className="text-[11px] text-muted-foreground">
          The best of the two types against each target.
        </p>
      ) : null}
    </div>
  );
}

function BestPokemon({ data, types }: { data: ChampionsData; types: PokemonTypeName[] }) {
  const pokemon = useMemo(
    () => filterChampions(data, { ...DEFAULT_LIST_FILTERS, types }).slice(0, SHOWN_POKEMON),
    [data, types],
  );
  if (pokemon.length === 0) {
    return <p className="text-sm text-muted-foreground">No Pokémon in Champions has both types.</p>;
  }
  return (
    <ul className="grid grid-cols-4 gap-2 lg:grid-cols-8 lg:gap-3">
      {pokemon.map((entry) => {
        const usage = getPerformance(data, entry)?.usage;
        return (
          <li key={entry.id}>
            <PokemonTile
              pokemon={entry}
              caption={usage ? formatShare(usage) : "—"}
              className="h-full"
            />
          </li>
        );
      })}
    </ul>
  );
}

export function TypesView() {
  const { types } = typesView.use();
  const label = types.map(titleCase).join(" and ");
  return (
    <ChampionsPage
      toolbar={
        <>
          <h1 className="sr-only">Type matchups in Pokémon Champions</h1>
          <DataNav />
        </>
      }
    >
      {(data) => (
        <div className="space-y-4">
          <PanelSection title="Pick one or two types">
            <TypePicker value={types} />
          </PanelSection>
          <div className="grid gap-4 lg:grid-cols-2">
            <PanelSection title={`${label} moves`} description="Damage they deal to each type.">
              <Attacking key={label} types={types} />
            </PanelSection>
            <PanelSection title={`${label} Pokémon`} description="Damage they take from each type.">
              <TypeDefenses key={label} types={types} />
            </PanelSection>
          </div>
          <PanelSection
            title={`Most used ${label} Pokémon`}
            description="Share of tournament teams this season."
          >
            <BestPokemon data={data} types={types} />
          </PanelSection>
          <PanelSection
            title="Full type chart"
            description="Attacking types on the left, defending types on top."
          >
            <TypeChart highlight={types} />
          </PanelSection>
        </div>
      )}
    </ChampionsPage>
  );
}
