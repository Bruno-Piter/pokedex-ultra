import type { StatName } from "@/features/pokemon/types";

/**
 * Ranked ladder usage from Pokémon Champions Battle Data. Their rules allow
 * reading it with credit but not republishing it, so it is requested when a
 * Pokémon is opened and never stored in this repository.
 */
const API_URL = "https://championsbattledata.com/api";

export const BATTLE_DATA_SITE = "https://championsbattledata.com";

export type BattleFormat = "Doubles" | "Singles";

/** `id` is the Showdown id of the move, item, ability, nature or Pokémon; share is 0–1. */
export type RankedShare = { id: string; name: string; share: number };

export type StatSpread = { points: Record<StatName, number>; share: number };

export type RankedUsage = {
  moves: RankedShare[];
  items: RankedShare[];
  abilities: RankedShare[];
  natures: RankedShare[];
  spreads: StatSpread[];
  /** The game lists partners in order, without a percentage. */
  mates: { id: string; name: string }[];
};

export type LadderEntry = { position: number; id: string; name: string };

type BattleRow = {
  category: string;
  rank: number;
  name: string;
  percentage_value: number | null;
  hp_points: number | "";
  attack_points: number | "";
  defense_points: number | "";
  sp_atk_points: number | "";
  sp_def_points: number | "";
  speed_points: number | "";
};

export function toShowdownId(name: string): string {
  return name
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

export function parseBattleRows(rows: readonly BattleRow[]): RankedUsage {
  const of = (category: string) =>
    rows.filter((row) => row.category === category).sort((a, b) => a.rank - b.rank);
  const shares = (category: string): RankedShare[] =>
    of(category)
      .filter((row) => row.name)
      .map((row) => ({
        id: toShowdownId(row.name),
        name: row.name,
        share: (row.percentage_value ?? 0) / 100,
      }));

  return {
    moves: shares("move"),
    items: shares("held_item"),
    abilities: shares("ability"),
    natures: shares("stat_alignment"),
    spreads: of("stat_points").map((row) => ({
      points: {
        hp: Number(row.hp_points) || 0,
        attack: Number(row.attack_points) || 0,
        defense: Number(row.defense_points) || 0,
        "special-attack": Number(row.sp_atk_points) || 0,
        "special-defense": Number(row.sp_def_points) || 0,
        speed: Number(row.speed_points) || 0,
      },
      share: (row.percentage_value ?? 0) / 100,
    })),
    mates: of("teammate")
      .filter((row) => row.name)
      .map((row) => ({ id: toShowdownId(row.name), name: row.name })),
  };
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T | null> {
  const response = await fetch(`${API_URL}${path}`, { signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Battle Data answered ${response.status}`);
  return (await response.json()) as T;
}

/** Ladder usage of a Pokémon, or null when it isn't ranked in that format. */
export async function fetchRankedUsage(
  showdownId: string,
  format: BattleFormat,
  signal?: AbortSignal,
): Promise<RankedUsage | null> {
  const data = await getJson<{ rows?: BattleRow[] }>(
    `/battle/${format}/${encodeURIComponent(showdownId)}`,
    signal,
  );
  return data?.rows?.length ? parseBattleRows(data.rows) : null;
}

/** Most used Pokémon on the ladder, in order. */
export async function fetchLadder(
  format: BattleFormat,
  signal?: AbortSignal,
): Promise<LadderEntry[]> {
  const data = await getJson<{
    rankings?: { position: number; name: string; showdownId: string }[];
  }>(`/rankings?format=${format}`, signal);
  return (data?.rankings ?? []).map(({ position, name, showdownId }) => ({
    position,
    name,
    id: showdownId,
  }));
}
