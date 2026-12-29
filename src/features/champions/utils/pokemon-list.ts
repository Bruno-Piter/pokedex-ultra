import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import type { StatFilterStat } from "@/features/pokemon/types";
import { matchesSearch } from "@/features/pokemon/utils/catalog-filters";
import { STAT_LABELS, STAT_ORDER, STAT_SHORT_LABELS } from "@/features/pokemon/utils/stats-calculator";
import { getPerformance } from "@/features/champions/utils/performance";
import { getFormat } from "@/lib/i18n/format";
import { defineText, type Language } from "@/lib/i18n/language";

const TEXT = defineText({
  en: {
    usage: "Usage",
    winRate: "Win rate",
    bst: "Stat total",
    number: "Number",
    name: "Name",
    win: "Win",
    use: "Use",
  },
  pt: {
    usage: "Uso",
    winRate: "Vitórias",
    bst: "Total",
    number: "Número",
    name: "Nome",
    win: "Vit.",
    use: "Uso",
  },
  ja: {
    usage: "使用率",
    winRate: "勝率",
    bst: "種族値合計",
    number: "番号",
    name: "名前",
    win: "勝率",
    use: "使用",
  },
});

export type ListSort = "usage" | "winRate" | "number" | "name" | StatFilterStat;
export type FormFilter = "all" | "pokemon" | "megas";

export type ListFilters = {
  search: string;
  /** Pokémon must have every one of these types. */
  types: string[];
  forms: FormFilter;
  sort: ListSort;
  /** Lowest first (or Z to A). */
  reversed: boolean;
};

export const DEFAULT_LIST_FILTERS: ListFilters = {
  search: "",
  types: [],
  forms: "all",
  sort: "usage",
  reversed: false,
};

export function getListSorts(language: Language): { value: ListSort; label: string }[] {
  const text = TEXT[language];
  const stats = STAT_LABELS[language];
  return [
    { value: "usage", label: text.usage },
    { value: "winRate", label: text.winRate },
    { value: "speed", label: stats.speed },
    ...STAT_ORDER.filter((stat) => stat !== "speed").map((stat) => ({
      value: stat,
      label: stats[stat],
    })),
    { value: "bst", label: text.bst },
    { value: "number", label: text.number },
    { value: "name", label: text.name },
  ];
}

/** A win rate from fewer matches than this says little, so it's listed last. */
const MIN_RANKED_MATCHES = 50;

function getStat(pokemon: ChampionsPokemon, stat: StatFilterStat): number {
  return stat === "bst" ? pokemon.bst : pokemon.stats[stat];
}

/** Value to sort by, or null for Pokémon without one (always listed last). */
function getSortValue(
  data: ChampionsData,
  pokemon: ChampionsPokemon,
  sort: Exclude<ListSort, "name">,
): number | null {
  if (sort === "number") return -pokemon.num;
  if (sort !== "usage" && sort !== "winRate") return getStat(pokemon, sort);
  const performance = getPerformance(data, pokemon);
  if (!performance) return null;
  if (sort === "usage") return performance.usage;
  return performance.matches >= MIN_RANKED_MATCHES ? performance.winRate : null;
}

export function filterChampions(data: ChampionsData, filters: ListFilters): ChampionsPokemon[] {
  const { search, types, forms, sort, reversed } = filters;
  const list = data.list.filter(
    (pokemon) =>
      (forms === "all" || (pokemon.kind === "mega") === (forms === "megas")) &&
      types.every((type) => pokemon.types.includes(type)) &&
      matchesSearch({ speciesId: pokemon.num, search: pokemon.search }, search),
  );
  const sign = reversed ? -1 : 1;
  if (sort === "name") return list.sort((a, b) => sign * a.name.localeCompare(b.name));

  const values = new Map(list.map((pokemon) => [pokemon, getSortValue(data, pokemon, sort)]));
  // Ties keep the dex order of `data.list`.
  return list.sort((a, b) => {
    const [first, second] = [values.get(a) ?? null, values.get(b) ?? null];
    if (first === null || second === null) return Number(first === null) - Number(second === null);
    return sign * (second - first);
  });
}

/** What a card shows for the current order. */
export function getListMetric(
  data: ChampionsData,
  pokemon: ChampionsPokemon,
  sort: ListSort,
  language: Language,
): { label: string; value: string } | null {
  if (sort !== "usage" && sort !== "winRate" && sort !== "number" && sort !== "name") {
    return { label: STAT_SHORT_LABELS[language][sort], value: String(getStat(pokemon, sort)) };
  }
  const performance = getPerformance(data, pokemon);
  if (!performance) return null;
  const text = TEXT[language];
  const format = getFormat(language);
  return sort === "winRate"
    ? { label: text.win, value: format.winRate(performance.winRate) }
    : { label: text.use, value: format.share(performance.usage) };
}
