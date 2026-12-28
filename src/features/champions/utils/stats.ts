import type { StatName } from "@/features/pokemon/types";

/**
 * Champions stats: always level 50, no IVs, and up to 32 stat points in each
 * stat (66 in total), each worth one point of the final value.
 */
export const MAX_STAT_POINTS = 32;
export const TOTAL_STAT_POINTS = 66;

export type NatureEffect = "up" | "down" | "none";

export function calcChampionsStat(
  stat: StatName,
  base: number,
  points = 0,
  nature: NatureEffect = "none",
): number {
  if (stat === "hp") return base === 1 ? 1 : base + points + 75;
  const value = base + points + 20;
  // Whole numbers only: 1.1 and 0.9 aren't exact in floating point.
  const percent = nature === "up" ? 110 : nature === "down" ? 90 : 100;
  return Math.floor((value * percent) / 100);
}

type Nature = { name: string; up: StatName | null; down: StatName | null };

const NATURE_TABLE: [string, StatName, StatName][] = [
  ["Lonely", "attack", "defense"],
  ["Adamant", "attack", "special-attack"],
  ["Naughty", "attack", "special-defense"],
  ["Brave", "attack", "speed"],
  ["Bold", "defense", "attack"],
  ["Impish", "defense", "special-attack"],
  ["Lax", "defense", "special-defense"],
  ["Relaxed", "defense", "speed"],
  ["Modest", "special-attack", "attack"],
  ["Mild", "special-attack", "defense"],
  ["Rash", "special-attack", "special-defense"],
  ["Quiet", "special-attack", "speed"],
  ["Calm", "special-defense", "attack"],
  ["Gentle", "special-defense", "defense"],
  ["Careful", "special-defense", "special-attack"],
  ["Sassy", "special-defense", "speed"],
  ["Timid", "speed", "attack"],
  ["Hasty", "speed", "defense"],
  ["Jolly", "speed", "special-attack"],
  ["Naive", "speed", "special-defense"],
];

const NATURES = new Map<string, Nature>([
  ...NATURE_TABLE.map(([name, up, down]): [string, Nature] => [
    name.toLowerCase(),
    { name, up, down },
  ]),
  ...["Hardy", "Docile", "Serious", "Bashful", "Quirky"].map((name): [string, Nature] => [
    name.toLowerCase(),
    { name, up: null, down: null },
  ]),
]);

export function getNature(id: string): Nature {
  return (
    NATURES.get(id) ?? { name: id.charAt(0).toUpperCase() + id.slice(1), up: null, down: null }
  );
}

/** Every nature, the ones that change nothing last. */
export const NATURE_IDS: readonly string[] = [...NATURES.keys()];

export function getNatureEffect(id: string | null, stat: StatName): NatureEffect {
  const { up, down } = id ? getNature(id) : { up: null, down: null };
  return stat === up ? "up" : stat === down ? "down" : "none";
}
