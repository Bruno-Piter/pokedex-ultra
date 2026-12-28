import type { StatName } from "@/features/pokemon/types";
import { STAT_ORDER } from "@/features/pokemon/utils/stats-calculator";
import { normalizeSearchText } from "@/lib/data/catalog";
import type {
  ChampionsData,
  ChampionsItem,
  ChampionsPokemon,
  TeamSet,
} from "@/lib/data/champions";
import { MAX_STAT_POINTS, TOTAL_STAT_POINTS } from "@/features/champions/utils/stats";

export const TEAM_SIZE = 6;
export const MAX_MOVES = 4;

export type StatPoints = Partial<Record<StatName, number>>;

/** A Pokémon of a saved team. Its Mega Evolution comes from the item, so it isn't kept. */
export type MySet = Omit<TeamSet, "mega"> & { points: StatPoints };

export type MyTeam = { id: string; name: string; sets: MySet[] };

// ---------------------------------------------------------------------------
// Stat points
// ---------------------------------------------------------------------------

export function countPoints(points: StatPoints): number {
  return STAT_ORDER.reduce((sum, stat) => sum + (points[stat] ?? 0), 0);
}

/** Changes one stat, held within its own limit and within what the other stats left. */
export function setPoints(points: StatPoints, stat: StatName, value: number): StatPoints {
  const left = TOTAL_STAT_POINTS - countPoints({ ...points, [stat]: 0 });
  const next = Math.max(0, Math.min(Math.round(value) || 0, MAX_STAT_POINTS, left));
  return { ...points, [stat]: next };
}

// ---------------------------------------------------------------------------
// Saved teams
// ---------------------------------------------------------------------------

type Saved = Record<string, unknown>;

const isObject = (value: unknown): value is Saved =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const toId = (value: unknown) => (typeof value === "string" && value ? value : null);

function parseSet(saved: unknown): MySet[] {
  const species = isObject(saved) ? toId(saved.species) : null;
  if (!isObject(saved) || !species) return [];
  const moves = Array.isArray(saved.moves) ? saved.moves.flatMap((move) => toId(move) ?? []) : [];
  const points = isObject(saved.points) ? saved.points : {};
  return [
    {
      species,
      item: toId(saved.item),
      ability: toId(saved.ability),
      nature: toId(saved.nature),
      moves: [...new Set(moves)].slice(0, MAX_MOVES),
      points: STAT_ORDER.reduce<StatPoints>(
        (sum, stat) => (points[stat] ? setPoints(sum, stat, Number(points[stat])) : sum),
        {},
      ),
    },
  ];
}

/** Reads the saved teams, leaving out whatever isn't one. */
export function parseTeams(raw: string | null): MyTeam[] {
  let saved: unknown;
  try {
    saved = JSON.parse(raw ?? "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(saved)) return [];
  return saved.flatMap((team: unknown) => {
    const id = isObject(team) ? toId(team.id) : null;
    if (!isObject(team) || !id) return [];
    const sets = Array.isArray(team.sets) ? team.sets.flatMap(parseSet) : [];
    return [{ id, name: toId(team.name) ?? "", sets: sets.slice(0, TEAM_SIZE) }];
  });
}

/** Mega Stones only fit their own Pokémon; everything else fits anyone. */
function canHold(item: ChampionsItem, pokemon: ChampionsPokemon): boolean {
  return !item.megaStone || pokemon.id in item.megaStone;
}

/** Leaves out what the game no longer has: a new season can change moves and items. */
export function keepKnown(team: MyTeam, data: ChampionsData): MyTeam {
  const numbers = new Set<number>();
  return {
    ...team,
    sets: team.sets.flatMap((set) => {
      const pokemon = data.byId.get(set.species);
      if (!pokemon || numbers.has(pokemon.num)) return [];
      numbers.add(pokemon.num);
      const item = set.item ? data.items.get(set.item) : undefined;
      return [
        {
          ...set,
          item: item && canHold(item, pokemon) ? item.id : null,
          ability: set.ability && pokemon.abilities.includes(set.ability) ? set.ability : null,
          moves: set.moves.filter((move) => pokemon.moves.includes(move) && data.moves.has(move)),
        },
      ];
    }),
  };
}

// ---------------------------------------------------------------------------
// Building
// ---------------------------------------------------------------------------

/** A Pokémon as it joins a team, with the ability most players pick. */
export function createSet(pokemon: ChampionsPokemon, data: ChampionsData): MySet {
  const popular = data.usage
    .get(pokemon.species)
    ?.abilities.find(({ id }) => pokemon.abilities.includes(id));
  return {
    species: pokemon.id,
    item: null,
    ability: popular?.id ?? pokemon.abilities[0] ?? null,
    nature: null,
    moves: [],
    points: {},
  };
}

/** The same set with the Mega Evolution its item unlocks, like the tournament ones. */
export function toTeamSet(set: MySet, data: ChampionsData): TeamSet {
  const stone = set.item ? data.items.get(set.item)?.megaStone : null;
  return { ...set, mega: stone?.[set.species] ?? null };
}

export type ItemOption = { item: ChampionsItem; share: number };

/** Items a Pokémon can hold: its Mega Stones, what its players bring, then the rest by use. */
export function getItemOptions(
  data: ChampionsData,
  pokemon: ChampionsPokemon,
  search: string,
): ItemOption[] {
  const words = normalizeSearchText(search).split(" ");
  const shares = new Map(
    data.usage.get(pokemon.species)?.items.map(({ id, share }) => [id, share]),
  );
  const count = (item: ChampionsItem) => data.itemUsage.get(item.id)?.count ?? 0;
  return [...data.items.values()]
    .filter((item) => canHold(item, pokemon) && words.every((word) => item.search.includes(word)))
    .map((item) => ({ item, share: shares.get(item.id) ?? 0 }))
    .sort(
      (a, b) =>
        Number(b.item.megaStone !== null) - Number(a.item.megaStone !== null) ||
        b.share - a.share ||
        count(b.item) - count(a.item) ||
        a.item.name.localeCompare(b.item.name),
    );
}

/** Items held by more than one Pokémon, which tournaments don't allow. */
export function getRepeatedItems(sets: readonly MySet[]): ReadonlySet<string> {
  const held = sets.flatMap(({ item }) => item ?? []);
  return new Set(held.filter((item, index) => held.indexOf(item) !== index));
}
