"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/feedback/empty-state";
import type { ChampionsData } from "@/lib/data/champions";
import { LineupAvatar } from "@/features/champions/components/team-lineup";
import { useMyTeams } from "@/features/champions/state/my-teams";
import {
  keepKnown,
  TEAM_SIZE,
  toTeamSet,
  type MyTeam,
} from "@/features/champions/utils/team-builder";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    create: "New team",
    empty: "No teams yet",
    emptyHint: "Build one with items, moves, abilities and stat points. It stays on this device.",
    unnamed: "Unnamed team",
    size: (count: number, max: number) => `${count} of ${max} Pokémon`,
  },
  pt: {
    create: "Novo time",
    empty: "Nenhum time ainda",
    emptyHint:
      "Monte um com itens, golpes, habilidades e pontos de atributo. Ele fica neste aparelho.",
    unnamed: "Time sem nome",
    size: (count, max) => `${count} de ${max} Pokémon`,
  },
  ja: {
    create: "新しいチーム",
    empty: "チームはまだありません",
    emptyHint: "持ち物、技、特性、能力ポイントを決めて作れます。この端末に保存されます。",
    unnamed: "名前のないチーム",
    size: (count, max) => `ポケモン ${count}/${max}`,
  },
});

const BUILDER = "/champions/teams/builder";

function CreateLink() {
  const t = useText(TEXT);
  return (
    <Link
      href={BUILDER}
      transitionTypes={["nav-forward"]}
      className="flex h-11 items-center gap-1.5 rounded-2xl bg-primary pr-4 pl-3 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 transition-[scale] outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-97"
    >
      <Plus className="size-4" strokeWidth={2.75} />
      {t.create}
    </Link>
  );
}

function MyTeamCard({ team, data }: { team: MyTeam; data: ChampionsData }) {
  const t = useText(TEXT);
  const { sets } = keepKnown(team, data);
  return (
    <Link
      href={`${BUILDER}?team=${team.id}`}
      transitionTypes={["nav-forward"]}
      className="glass-panel block rounded-3xl p-3.5 transition-colors outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring sm:p-4"
    >
      <span className="flex items-center gap-2">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-heading text-[15px] font-bold">
            {team.name || t.unnamed}
          </span>
          <span className="block text-xs text-muted-foreground">
            {t.size(sets.length, TEAM_SIZE)}
          </span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
      </span>
      <span className="mt-3 grid grid-cols-6 gap-1.5">
        {sets.map((set) => (
          <LineupAvatar key={set.species} set={toTeamSet(set, data)} data={data} />
        ))}
        {Array.from({ length: TEAM_SIZE - sets.length }).map((_, index) => (
          <span
            key={index}
            className="aspect-square w-full max-w-16 rounded-full border-2 border-dashed border-border"
          />
        ))}
      </span>
    </Link>
  );
}

/** Teams built on this device. */
export function MyTeams({ data }: { data: ChampionsData }) {
  const t = useText(TEXT);
  const teams = useMyTeams();
  if (teams.length === 0) {
    return <EmptyState title={t.empty} description={t.emptyHint} action={<CreateLink />} />;
  }
  return (
    <>
      <div className="mb-4 flex">
        <CreateLink />
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-2 xl:grid-cols-3">
        {teams.map((team) => (
          <MyTeamCard key={team.id} team={team} data={data} />
        ))}
      </div>
    </>
  );
}
