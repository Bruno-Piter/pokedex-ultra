"use client";

import { createStoredValue } from "@/lib/stored-value";
import { parseTeams, type MyTeam } from "@/features/champions/utils/team-builder";

/** Teams built by the user, newest first, kept on this device. */
const teams = createStoredValue<MyTeam[]>("champions-teams", parseTeams, JSON.stringify);

export const useMyTeams = teams.use;

export function createTeam(): MyTeam {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return { id, name: "", sets: [] };
}

/** Adds the team, or replaces the version already saved. */
export function saveTeam(team: MyTeam) {
  const saved = teams.read();
  const index = saved.findIndex(({ id }) => id === team.id);
  teams.write(index < 0 ? [team, ...saved] : saved.with(index, team));
}

export function deleteTeam(id: string) {
  teams.write(teams.read().filter((team) => team.id !== id));
}
