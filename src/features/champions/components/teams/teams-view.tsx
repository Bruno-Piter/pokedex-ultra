"use client";

import { Plus, X } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { MyTeams } from "@/features/champions/components/teams/my-teams";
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
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    tabTitle: "Champions Teams",
    title: "Teams",
    view: "View",
    views: { teams: "Top teams", duos: "Duos", trios: "Trios", mine: "My teams" },
    teamsNote: (tournaments: number) =>
      `The best results of ${tournaments} tournaments. Tap a team to see every set.`,
    coresNote: "Pokémon that win the most when they play together.",
    mineNote: "Teams you built, saved on this device.",
    loading: "Loading teams",
    error: "Couldn't load the teams",
    more: "Show more teams",
    nothing: "Nothing found",
    nothingHint: (name: string) => `${name} isn't in any of the season's best results.`,
    filter: "With a Pokémon",
    clearFilter: (name: string) => `Stop filtering by ${name}`,
    filterTitle: "Teams with…",
    filterHint: "Pick a Pokémon to see who it wins with.",
    unused: "No tournament team used it.",
  },
  pt: {
    tabTitle: "Times do Champions",
    title: "Times",
    view: "Ver",
    views: { teams: "Melhores", duos: "Duplas", trios: "Trios", mine: "Meus times" },
    teamsNote: (tournaments) =>
      `Os melhores resultados de ${tournaments} torneios. Toque em um time para ver os detalhes.`,
    coresNote: "Os Pokémon que mais vencem quando jogam juntos.",
    mineNote: "Times que você montou, salvos neste aparelho.",
    loading: "Carregando times",
    error: "Não foi possível carregar os times",
    more: "Mostrar mais times",
    nothing: "Nada encontrado",
    nothingHint: (name) => `${name} não aparece em nenhum dos melhores resultados da temporada.`,
    filter: "Com um Pokémon",
    clearFilter: (name) => `Parar de filtrar por ${name}`,
    filterTitle: "Times com…",
    filterHint: "Escolha um Pokémon para ver com quem ele vence.",
    unused: "Nenhum time de torneio usou.",
  },
  ja: {
    tabTitle: "チャンピオンズのチーム",
    title: "チーム",
    view: "表示",
    views: { teams: "上位", duos: "コンビ", trios: "トリオ", mine: "マイチーム" },
    teamsNote: (tournaments) =>
      `${tournaments}大会の好成績チームです。タップすると全員の型が見られます。`,
    coresNote: "一緒に使うと勝率が高いポケモン。",
    mineNote: "自分で作ったチーム。この端末に保存されています。",
    loading: "チームを読み込み中",
    error: "チームを読み込めませんでした",
    more: "もっと見る",
    nothing: "見つかりませんでした",
    nothingHint: (name) => `今シーズンの好成績に${name}は入っていません。`,
    filter: "ポケモンで絞り込む",
    clearFilter: (name) => `${name}での絞り込みをやめる`,
    filterTitle: "チームにいるポケモン…",
    filterHint: "ポケモンを選ぶと、誰と組んで勝っているかが分かります。",
    unused: "使った大会チームはありません。",
  },
});

type ResultsView = "teams" | "duos" | "trios";
type View = ResultsView | "mine";

const VIEWS: View[] = ["teams", "duos", "trios", "mine"];

const CARD_GRID = "grid items-start gap-3 lg:grid-cols-2 xl:grid-cols-3";

function TeamsSkeleton() {
  const t = useText(TEXT);
  return (
    <div className={CARD_GRID} aria-busy aria-label={t.loading}>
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
  const t = useText(TEXT);
  return (
    <EmptyState
      title={t.nothing}
      description={pokemon ? t.nothingHint(pokemon.name) : undefined}
    />
  );
}

function TeamList({ data, pokemon }: { data: ChampionsData; pokemon?: ChampionsPokemon }) {
  const t = useText(TEXT);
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
        title={t.error}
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
          {t.more}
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
  const t = useText(TEXT);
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
            aria-label={t.clearFilter(pokemon.name)}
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
          {t.filter}
        </button>
      )}
      <PokemonPicker
        data={data}
        open={open}
        onOpenChange={setOpen}
        onPick={({ id }) => onChange(id)}
        usedOnly
        title={t.filterTitle}
        description={t.filterHint}
        empty={t.unused}
      />
    </>
  );
}

function Results({ data, view }: { data: ChampionsData; view: ResultsView }) {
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

function Teams() {
  const t = useText(TEXT);
  const [view, setView] = useUrlChoice<View>("view", VIEWS, "teams");
  return (
    <ChampionsPage
      tabTitle={t.tabTitle}
      title={t.title}
      description={(data) =>
        view === "teams"
          ? t.teamsNote(data.totals.tournaments)
          : view === "mine"
            ? t.mineNote
            : t.coresNote
      }
      toolbar={
        <Segmented
          label={t.view}
          options={VIEWS.map((value) => ({ value, label: t.views[value] }))}
          value={view}
          onChange={setView}
          className="mb-3 lg:max-w-lg"
        />
      }
      skeleton={<TeamsSkeleton />}
    >
      {(data) => (view === "mine" ? <MyTeams data={data} /> : <Results data={data} view={view} />)}
    </ChampionsPage>
  );
}

/** The boundary is in here, not in the page, so that the previous screen stays until this one has loaded. */
export function TeamsView() {
  return (
    <Suspense>
      <Teams />
    </Suspense>
  );
}
