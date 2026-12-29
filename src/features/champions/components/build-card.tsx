import type { Build, ChampionsData } from "@/lib/data/champions";
import { ChampionsLink } from "@/features/champions/components/champions-link";
import { ItemSprite } from "@/features/champions/components/item-sprite";
import { MoveChip } from "@/features/champions/components/move-chip";
import { PokemonAvatar } from "@/features/champions/components/pokemon-tile";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { describeNature, getNatureName } from "@/features/champions/utils/stats-labels";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useLanguage } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    about: (name: string) => `About ${name}`,
    noItem: "No item",
    winRate: "win rate",
    ofTeams: "of its teams",
    teams: (count: string) => `${count} teams`,
    with: "With",
  },
  pt: {
    about: (name) => `Sobre ${name}`,
    noItem: "Sem item",
    winRate: "de vitórias",
    ofTeams: "dos times dele",
    teams: (count) => `${count} times`,
    with: "Com",
  },
  ja: {
    about: (name) => `${name}について`,
    noItem: "持ち物なし",
    winRate: "勝率",
    ofTeams: "のチームが採用",
    teams: (count) => `${count}チーム`,
    with: "相方",
  },
});

const MAX_MATES = 5;

/** A complete set (item, ability, nature and moves) with how it performs. */
export function BuildCard({ build, data }: { build: Build; data: ChampionsData }) {
  const [language] = useLanguage();
  const t = TEXT[language];
  const format = useFormat();
  const item = data.items.get(build.item);
  const ability = data.abilities.get(build.ability);
  const nature = build.natures[0];
  const natureEffect = nature ? describeNature(nature.id, language) : null;
  const mates = build.mates.flatMap((id) => data.byId.get(id) ?? []).slice(0, MAX_MATES);

  return (
    <article className="glass-panel space-y-3 rounded-3xl p-4">
      <div className="flex items-center gap-3">
        {item ? (
          <button
            type="button"
            onClick={() => openEntry("item", item.id)}
            aria-label={t.about(item.name)}
            className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-muted ring-1 ring-border transition-transform outline-none ring-inset focus-visible:ring-3 focus-visible:ring-ring active:scale-95"
          >
            <ItemSprite item={item} className="size-9" />
          </button>
        ) : null}
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-heading text-base font-bold">{item?.name ?? t.noItem}</h3>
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
                {getNatureName(nature.id, language)}
                {natureEffect ? ` (${natureEffect})` : ""}
              </span>
            ) : null}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-heading text-lg leading-none font-black tabular-nums">
            {format.winRate(build.winRate)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">{t.winRate}</p>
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
            {format.share(build.share)}
          </strong>{" "}
          {t.ofTeams}
          <span className="max-sm:hidden"> · {t.teams(format.number(build.count))}</span>
        </p>
        {mates.length > 0 ? (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground">{t.with}</span>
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
