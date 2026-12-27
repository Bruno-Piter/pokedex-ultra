import type { Build, ChampionsData } from "@/lib/data/champions";
import { ChampionsLink } from "@/features/champions/components/champions-link";
import { ItemSprite } from "@/features/champions/components/item-sprite";
import { MoveChip } from "@/features/champions/components/move-chip";
import { PokemonAvatar } from "@/features/champions/components/pokemon-tile";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { formatShare, formatWinRate } from "@/features/champions/utils/format";
import { getNature } from "@/features/champions/utils/stats";
import { describeNature } from "@/features/champions/utils/stats-labels";

const MAX_MATES = 5;

/** A complete set (item, ability, nature and moves) with how it performs. */
export function BuildCard({ build, data }: { build: Build; data: ChampionsData }) {
  const item = data.items.get(build.item);
  const ability = data.abilities.get(build.ability);
  const nature = build.natures[0];
  const mates = build.mates.flatMap((id) => data.byId.get(id) ?? []).slice(0, MAX_MATES);

  return (
    <article className="glass-panel space-y-3 rounded-3xl p-4">
      <div className="flex items-center gap-3">
        {item ? (
          <button
            type="button"
            onClick={() => openEntry("item", item.id)}
            aria-label={`About ${item.name}`}
            className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-muted ring-1 ring-border transition-transform outline-none ring-inset focus-visible:ring-3 focus-visible:ring-ring active:scale-95"
          >
            <ItemSprite item={item} className="size-9" />
          </button>
        ) : null}
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-heading text-base font-bold">{item?.name ?? "No item"}</h3>
          <p className="mt-0.5 flex flex-wrap gap-x-2 text-xs leading-snug text-muted-foreground">
            {ability ? (
              <button
                type="button"
                onClick={() => openEntry("ability", ability.id)}
                className="font-semibold text-foreground underline decoration-border underline-offset-3 outline-none hover:decoration-primary focus-visible:ring-2 focus-visible:ring-ring"
              >
                {ability.name}
              </button>
            ) : null}
            {nature ? (
              <span className="whitespace-nowrap">
                {getNature(nature.id).name}
                {describeNature(nature.id) ? ` (${describeNature(nature.id)})` : ""}
              </span>
            ) : null}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-heading text-lg leading-none font-black tabular-nums">
            {formatWinRate(build.winRate)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">win rate</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {build.moves.map((move) => (
          <MoveChip key={move} move={data.moves.get(move)} />
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-3">
        <p className="text-xs text-muted-foreground">
          <strong className="font-heading text-sm font-bold text-foreground tabular-nums">
            {formatShare(build.share)}
          </strong>{" "}
          of its teams
          <span className="max-sm:hidden"> · {build.count.toLocaleString("en-US")} teams</span>
        </p>
        {mates.length > 0 ? (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground">With</span>
            <div className="flex -space-x-1.5">
              {mates.map((mate) => (
                <ChampionsLink
                  key={mate.id}
                  pokemon={mate}
                  aria-label={mate.name}
                  title={mate.name}
                  className="rounded-full ring-2 ring-card transition-transform outline-none hover:z-10 hover:-translate-y-0.5 focus-visible:z-10 focus-visible:ring-ring"
                >
                  <PokemonAvatar pokemon={mate} className="size-8" />
                </ChampionsLink>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
}
