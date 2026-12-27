import type {
  ChampionsData,
  ChampionsPokemon,
  MegaUsage,
  PokemonUsage,
} from "@/lib/data/champions";
import { groupByTier } from "@/features/champions/utils/tiers";

export type Highlight<T> = { pokemon: ChampionsPokemon; stats: T };

/** Below this share of teams, a change in usage is mostly noise. */
const MIN_TREND_USAGE = 0.03;

/** What the Champions home page shows, taken from the season's results. */
export function getHighlights(data: ChampionsData) {
  const pair = <T extends PokemonUsage | MegaUsage>(stats: T): Highlight<T>[] => {
    const pokemon = data.byId.get(stats.id);
    return pokemon ? [{ pokemon, stats }] : [];
  };
  const byUsage = [...data.usage.values()].sort((a, b) => a.rank - b.rank).flatMap(pair);

  return {
    mostUsed: byUsage.slice(0, 8),
    topTier: groupByTier(data, "pokemon")
      .filter(({ tier }) => tier === "S" || tier === "A")
      .flatMap(({ tier, entries }) => entries.map((entry) => ({ ...entry, tier }))),
    rising: byUsage
      .filter(({ stats }) => stats.usage >= MIN_TREND_USAGE && stats.trend > 0.005)
      .sort((a, b) => b.stats.trend - a.stats.trend)
      .slice(0, 5),
    topMegas: [...data.megaUsage.values()]
      .filter((stats) => stats.tier !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .sort((a, b) => (b.winRate ?? 0) - (a.winRate ?? 0))
      .flatMap(pair),
  };
}
