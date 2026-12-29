import type { ChampionsData, Core, WinRecord } from "@/lib/data/champions";
import { ChampionsLink } from "@/features/champions/components/champions-link";
import { PokemonAvatar } from "@/features/champions/components/pokemon-tile";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: { usage: (share: string) => `On ${share} of teams`, winRate: "win rate" },
  pt: { usage: (share) => `Em ${share} dos times`, winRate: "de vitórias" },
  ja: { usage: (share) => `${share}のチームが採用`, winRate: "勝率" },
});

/** Two or three Pokémon that win together. */
export function CoreCard({ core, data }: { core: Core & WinRecord; data: ChampionsData }) {
  const t = useText(TEXT);
  const format = useFormat();
  const members = core.members.flatMap((id) => data.byId.get(id) ?? []);
  return (
    <article className="glass-panel flex items-center gap-3 rounded-3xl p-3">
      <div className="flex shrink-0 -space-x-3">
        {members.map((pokemon, index) => (
          <ChampionsLink
            key={pokemon.id}
            pokemon={pokemon}
            aria-label={pokemon.name}
            className="relative rounded-full ring-3 ring-card transition-transform outline-none hover:z-10 hover:-translate-y-1 focus-visible:z-10 focus-visible:ring-ring"
            style={{ zIndex: members.length - index }}
          >
            <PokemonAvatar pokemon={pokemon} className="size-12" />
          </ChampionsLink>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 text-sm leading-tight font-bold text-balance">
          {members.map((pokemon) => pokemon.name).join(" + ")}
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          {t.usage(format.share(core.count / data.totals.teams))}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-heading text-lg leading-none font-black text-success tabular-nums">
          {format.winRate(core.winRate)}
        </p>
        <p className="mt-1 text-[11px] text-muted-foreground">{t.winRate}</p>
      </div>
    </article>
  );
}
