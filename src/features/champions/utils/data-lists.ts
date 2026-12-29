import { normalizeSearchText } from "@/lib/data/catalog";
import type {
  ChampionsAbility,
  ChampionsData,
  ChampionsItem,
  ChampionsMove,
  EntryUsage,
} from "@/lib/data/champions";
import type { DamageClass } from "@/lib/data/moves";
import { matchesTarget, type TargetFilter } from "@/features/pokemon/utils/move-targets";

export type MoveSort = "usage" | "power" | "name";
export type ItemKind = "all" | "held" | "berries" | "megaStones";
export type AbilitySort = "usage" | "name";

type Entry = { id: string; name: string; search: string };

/** Every word of the search must be in the name. */
function matches(entry: Entry, search: string): boolean {
  return normalizeSearchText(search)
    .split(" ")
    .every((word) => entry.search.includes(word));
}

function byUsage(usage: ReadonlyMap<string, EntryUsage>) {
  return (a: Entry, b: Entry) =>
    (usage.get(b.id)?.count ?? 0) - (usage.get(a.id)?.count ?? 0) || a.name.localeCompare(b.name);
}

const byName = (a: Entry, b: Entry) => a.name.localeCompare(b.name);

export function filterMoves(
  data: ChampionsData,
  filters: {
    search: string;
    types: string[];
    category: "all" | DamageClass;
    target: TargetFilter;
    sort: MoveSort;
  },
): ChampionsMove[] {
  const { search, types, category, target, sort } = filters;
  return [...data.moves.values()]
    .filter(
      (move) =>
        (types.length === 0 || types.includes(move.type)) &&
        (category === "all" || move.category === category) &&
        matchesTarget(move.target, target) &&
        matches(move, search),
    )
    .sort(
      sort === "name"
        ? byName
        : sort === "power"
          ? (a, b) => (b.power ?? 0) - (a.power ?? 0) || byName(a, b)
          : byUsage(data.moveUsage),
    );
}

export function getItemKind(item: ChampionsItem): Exclude<ItemKind, "all"> {
  if (item.megaStone) return "megaStones";
  return item.id.endsWith("berry") ? "berries" : "held";
}

export function filterItems(
  data: ChampionsData,
  { search, kind }: { search: string; kind: ItemKind },
): ChampionsItem[] {
  return [...data.items.values()]
    .filter((item) => (kind === "all" || getItemKind(item) === kind) && matches(item, search))
    .sort(byUsage(data.itemUsage));
}

export function filterAbilities(
  data: ChampionsData,
  { search, sort }: { search: string; sort: AbilitySort },
): ChampionsAbility[] {
  return [...data.abilities.values()]
    .filter((ability) => matches(ability, search))
    .sort(sort === "name" ? byName : byUsage(data.abilityUsage));
}
