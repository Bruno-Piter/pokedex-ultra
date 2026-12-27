"use client";

import { Plus, X } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { useUrlChoice } from "@/hooks/use-url-choice";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { ChampionsPage } from "@/features/champions/components/champions-page";
import { CoreCard } from "@/features/champions/components/core-card";
import { PokemonAvatar } from "@/features/champions/components/pokemon-tile";
import { TeamCard } from "@/features/champions/components/team-card";
import { PokemonPicker } from "@/features/champions/components/teams/pokemon-picker";
import { useChampionsTeams } from "@/features/champions/hooks/use-champions";
import {
  resetVisibleTeams,
  showMoreTeams,
  useVisibleTeams,
} from "@/features/champions/state/teams-view";

type View = "teams" | "duos" | "trios";

const VIEWS: View[] = ["teams", "duos", "trios"];
const VIEW_OPTIONS: { value: View; label: string }[] = [
  { value: "teams", label: "Top teams" },
  { value: "duos", label: "Duos" },
  { value: "trios", label: "Trios" },
];

const CARD_GRID = "grid items-start gap-3 lg:grid-cols-2 xl:grid-cols-3";

function TeamsSkeleton() {
  return (
    <div className={CARD_GRID} aria-busy aria-label="Loading teams">
      {Array.from({ length: 9 }).map((_, index) => (
        <Skeleton
          key={index}
          className="h-[9.5rem] rounded-3xl"
          style={{ opacity: 1 - index * 0.09 }}
        />
      ))}
    </div>
  );
}

function NoResults({ pokemon }: { pokemon: ChampionsPokemon | undefined }) {
  return (
    <EmptyState
      title="Nothing found"
      description={`${pokemon?.name ?? "It"} isn't in any of the season's best results.`}
    />
  );
}

function TeamList({ data, pokemon }: { data: ChampionsData; pokemon?: ChampionsPokemon }) {
  const teams = useChampionsTeams();
  const visible = useVisibleTeams();
  const results = useMemo(
    () =>
      pokemon
        ? teams.data?.filter((team) => team.sets.some((set) => set.species === pokemon.id))
        : teams.data,
    [teams.data, pokemon],
  );

  if (teams.isError) {
    return (
      <ErrorState
        title="Couldn't load the teams"
        onRetry={() => void teams.refetch()}
        retrying={teams.isFetching}
      />
    );
  }
  if (!results) return <TeamsSkeleton />;
  if (results.length === 0) return <NoResults pokemon={pokemon} />;
  return (
    <>
      <div className={CARD_GRID}>
        {results.slice(0, visible).map((team) => (
          <TeamCard key={team.index} team={team} data={data} highlight={pokemon?.id} />
        ))}
      </div>
      {results.length > visible ? (
        <Button
          variant="secondary"
          onClick={() => showMoreTeams(visible)}
          className="mt-4 h-12 w-full rounded-2xl font-semibold"
        >
          Show more teams
        </Button>
      ) : null}
    </>
  );
}

function CoreList({
  data,
  size,
  pokemon,
}: {
  data: ChampionsData;
  size: "pairs" | "trios";
  pokemon?: ChampionsPokemon;
}) {
  const cores = data.cores[size].filter(({ members }) => !pokemon || members.includes(pokemon.id));
  if (cores.length === 0) return <NoResults pokemon={pokemon} />;
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {cores.map((core) => (
        <CoreCard key={core.members.join()} core={core} data={data} />
      ))}
    </div>
  );
}

function PokemonFilter({
  data,
  pokemon,
  onChange,
}: {
  data: ChampionsData;
  pokemon?: ChampionsPokemon;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {pokemon ? (
        <div className="flex h-11 items-center rounded-2xl border border-primary/50 bg-primary/12">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex h-full min-w-0 items-center gap-2 rounded-l-2xl pr-1 pl-1.5 text-sm font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            <PokemonAvatar pokemon={pokemon} className="size-8" />
            <span className="truncate">{pokemon.name}</span>
          </button>
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label={`Stop filtering by ${pokemon.name}`}
            className="flex size-11 items-center justify-center rounded-r-2xl text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-11 items-center gap-1.5 rounded-2xl border border-input bg-card/80 pr-4 pl-3 text-sm font-semibold transition-[background-color,scale] outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring active:scale-97"
        >
          <Plus className="size-4 text-primary" />
          With a Pokémon
        </button>
      )}
      <PokemonPicker data={data} open={open} onOpenChange={setOpen} onPick={onChange} />
    </>
  );
}

function Teams({ data, view }: { data: ChampionsData; view: View }) {
  const species = useMemo(() => [...data.usage.keys()], [data]);
  const [selected, setSelected] = useUrlChoice<string>("with", species, "");
  const pokemon = data.byId.get(selected);

  return (
    <>
      <div className="mb-4 flex">
        <PokemonFilter
          data={data}
          pokemon={pokemon}
          onChange={(id) => {
            resetVisibleTeams();
            setSelected(id);
          }}
        />
      </div>
      <div key={`${view}:${selected}`} className="animate-fade-up">
        {view === "teams" ? (
          <TeamList data={data} pokemon={pokemon} />
        ) : (
          <CoreList data={data} size={view === "duos" ? "pairs" : "trios"} pokemon={pokemon} />
        )}
      </div>
    </>
  );
}

export function TeamsView() {
  const [view, setView] = useUrlChoice<View>("view", VIEWS, "teams");
  return (
    <ChampionsPage
      title="Teams"
      description={(data) =>
        view === "teams"
          ? `The best results of ${data.totals.tournaments} tournaments. Tap a team to see every set.`
          : "Pokémon that win the most when they play together."
      }
      toolbar={
        <Segmented
          label="View"
          options={VIEW_OPTIONS}
          value={view}
          onChange={setView}
          className="mb-3 lg:max-w-md"
        />
      }
      skeleton={<TeamsSkeleton />}
    >
      {(data) => <Teams data={data} view={view} />}
    </ChampionsPage>
  );
}
