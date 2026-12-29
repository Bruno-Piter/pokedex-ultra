import type { ChampionsData, ChampionsMove, ChampionsPokemon } from "@/lib/data/champions";
import { normalizeSearchText } from "@/lib/data/catalog";
import type { CategoryFilter } from "@/features/pokemon/components/damage-class";
import { matchesTarget, type TargetFilter } from "@/features/pokemon/utils/move-targets";
import { matchesTypeName } from "@/features/pokemon/utils/type-names";

/** A move the Pokémon can learn and the share of its teams that bring it (0–1). */
export type LearnedMove = { move: ChampionsMove; share: number };

/** Everything the Pokémon can learn in Champions, most used first. */
export function getLearnset(data: ChampionsData, pokemon: ChampionsPokemon): LearnedMove[] {
  const shares = new Map(
    data.usage.get(pokemon.species)?.moves.map(({ id, share }) => [id, share]),
  );
  return pokemon.moves
    .flatMap((id) => data.moves.get(id) ?? [])
    .map((move) => ({ move, share: shares.get(move.id) ?? 0 }))
    .sort((a, b) => b.share - a.share || a.move.name.localeCompare(b.move.name));
}

/** Finds moves by name or by type ("fire", "fogo"), by category and by who they hit. */
export function filterLearnset(
  learnset: readonly LearnedMove[],
  { search, category, target }: { search: string; category: CategoryFilter; target: TargetFilter },
): LearnedMove[] {
  const text = normalizeSearchText(search);
  return learnset.filter(
    ({ move }) =>
      (category === "all" || move.category === category) &&
      matchesTarget(move.target, target) &&
      (!text || move.search.includes(text) || matchesTypeName(move.type, text)),
  );
}
