import type { ChampionsData, TeamSet } from "@/lib/data/champions";
import { ItemSprite } from "@/features/champions/components/item-sprite";
import { PokemonAvatar } from "@/features/champions/components/pokemon-tile";
import { cn } from "@/lib/utils";

/** The form shown for a team member: its Mega Evolution when it holds the stone. */
export function getShownForm(set: TeamSet, data: ChampionsData) {
  return data.byId.get(set.mega ?? set.species) ?? data.byId.get(set.species);
}

/** Portrait of a team member with its item in the corner. */
export function LineupAvatar({
  set,
  data,
  highlight = false,
  className,
}: {
  set: TeamSet;
  data: ChampionsData;
  highlight?: boolean;
  className?: string;
}) {
  const pokemon = getShownForm(set, data);
  if (!pokemon) return null;
  return (
    <span className={cn("relative block w-full max-w-16", className)} title={pokemon.name}>
      <PokemonAvatar
        pokemon={pokemon}
        className={cn("aspect-square size-auto w-full", highlight && "outline-3 outline-offset-1 outline-primary")}
      />
      <span className="absolute -right-0.5 -bottom-1 flex size-5 items-center justify-center rounded-full bg-popover ring-1 ring-border">
        <ItemSprite item={set.item ? data.items.get(set.item) : undefined} className="size-4" />
      </span>
      <span className="sr-only">{pokemon.name}</span>
    </span>
  );
}
