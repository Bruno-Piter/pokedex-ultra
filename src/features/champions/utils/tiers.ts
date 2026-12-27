import { TIERS, type ChampionsData, type ChampionsPokemon, type Tier } from "@/lib/data/champions";

export type TierGroup = { tier: Tier; entries: { pokemon: ChampionsPokemon; winRate: number | null }[] };

/** Pokémon rarer than this say little, even with a high win rate. */
const MIN_GEM_USAGE = 0.01;
const GEM_COUNT = 8;

/**
 * Pokémon (or Mega Evolutions) of each tier, by win rate. Tiers themselves come
 * from `score`, which is stricter with small samples.
 */
export function groupByTier(data: ChampionsData, forms: "pokemon" | "megas"): TierGroup[] {
  const ranked = [...(forms === "megas" ? data.megaUsage : data.usage).values()].sort(
    (a, b) => (b.winRate ?? 0) - (a.winRate ?? 0),
  );
  return TIERS.map((tier) => ({
    tier,
    entries: ranked
      .filter((stats) => stats.tier === tier)
      .flatMap(({ id, winRate }) => {
        const pokemon = data.byId.get(id);
        return pokemon ? [{ pokemon, winRate }] : [];
      }),
  })).filter(({ entries }) => entries.length > 0);
}

/** Too rare for a tier, but with the best results among the rest. */
export function getHiddenGems(data: ChampionsData): TierGroup["entries"] {
  return [...data.usage.values()]
    .filter((stats) => stats.tier === null && stats.usage >= MIN_GEM_USAGE)
    .sort((a, b) => b.score - a.score)
    .slice(0, GEM_COUNT)
    .sort((a, b) => (b.winRate ?? 0) - (a.winRate ?? 0))
    .flatMap(({ id, winRate }) => {
      const pokemon = data.byId.get(id);
      return pokemon ? [{ pokemon, winRate }] : [];
    });
}
