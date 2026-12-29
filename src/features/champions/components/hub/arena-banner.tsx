import { Trophy } from "lucide-react";
import type { CSSProperties } from "react";
import type { ChampionsData, PokemonUsage } from "@/lib/data/champions";
import { ChampionsLink } from "@/features/champions/components/champions-link";
import type { Highlight } from "@/features/champions/utils/highlights";
import { PokemonArtwork } from "@/features/pokemon/components/pokemon-artwork";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    place: (place: number, name: string, share: string) =>
      `Number ${place}: ${name}, on ${share} of teams`,
    intro: "The most used Pokémon in",
    teams: (count: string) => `${count} teams`,
    source: (tournaments: string, start: string) => `from ${tournaments} tournaments since ${start}.`,
  },
  pt: {
    place: (place, name, share) => `Número ${place}: ${name}, em ${share} dos times`,
    intro: "Os Pokémon mais usados em",
    teams: (count) => `${count} times`,
    source: (tournaments, start) => `de ${tournaments} torneios desde ${start}`,
  },
  ja: {
    place: (place, name, share) => `${place}位：${name}、${share}のチームが採用`,
    intro: "使用率上位のポケモン：",
    teams: (count) => `${count}チーム`,
    source: (tournaments, start) => `${start}以降の${tournaments}大会のデータ。`,
  },
});

/** Left to right: second, first and third place. */
const STEPS = [
  { place: 2, medal: "#ced6e6", step: "h-24 lg:h-32", art: "w-[92%]", delay: 160 },
  { place: 1, medal: "#ffd43b", step: "h-32 lg:h-44", art: "w-[112%]", delay: 0 },
  { place: 3, medal: "#eea46c", step: "h-[4.75rem] lg:h-24", art: "w-[86%]", delay: 280 },
];

function Podium({ entries }: { entries: Highlight<PokemonUsage>[] }) {
  const t = useText(TEXT);
  const format = useFormat();
  return (
    <ol className="mx-auto grid w-full max-w-md grid-cols-3 items-end gap-1.5 lg:max-w-xl lg:gap-2.5">
      {STEPS.map(({ place, medal, step, art, delay }) => {
        const entry = entries[place - 1];
        if (!entry) return <li key={place} />;
        const { pokemon, stats } = entry;
        return (
          <li key={place} className="min-w-0">
            <ChampionsLink
              pokemon={pokemon}
              aria-label={t.place(place, pokemon.name, format.share(stats.usage))}
              className="group relative flex flex-col items-center rounded-t-2xl outline-none focus-visible:ring-3 focus-visible:ring-white"
              style={{ "--medal": medal } as CSSProperties}
            >
              <span
                className={cn("podium-pokemon relative z-10 -mb-3 block aspect-square", art)}
                style={{ animationDelay: `${delay + 380}ms` }}
              >
                <span className="relative block size-full transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-2 group-hover:scale-105">
                  <PokemonArtwork
                    id={pokemon.pokemonId}
                    alt=""
                    flags={pokemon.sprites}
                    sizes="(min-width: 1024px) 210px, 130px"
                    eager
                    className="drop-shadow-[0_14px_14px_rgb(0_0_0/0.55)]"
                  />
                </span>
              </span>
              <span
                className={cn(
                  "podium-step flex w-full flex-col items-center justify-start rounded-t-2xl px-1 pt-4 text-center",
                  step,
                )}
                style={{ animationDelay: `${delay}ms` }}
              >
                <span className="line-clamp-2 font-heading text-[13px] leading-[1.1] font-bold text-balance lg:text-base">
                  {pokemon.name}
                </span>
                <span
                  className="mt-1 font-heading text-lg leading-none font-black tabular-nums lg:text-2xl"
                  style={{ color: medal }}
                >
                  {format.share(stats.usage)}
                </span>
              </span>
            </ChampionsLink>
          </li>
        );
      })}
    </ol>
  );
}

/** Top of the Champions home: current rules, season size and the most used Pokémon. */
export function ArenaBanner({
  data,
  podium,
}: {
  data: ChampionsData;
  podium: Highlight<PokemonUsage>[];
}) {
  const t = useText(TEXT);
  const format = useFormat();
  const { regulation, totals } = data;
  return (
    <section className="arena relative isolate overflow-hidden rounded-4xl px-4 pt-5 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-end lg:gap-8 lg:rounded-4xl lg:px-12 lg:pt-10">
      <div aria-hidden className="arena-beams absolute inset-0 -z-10" />
      <div className="text-center lg:self-center lg:pb-10 lg:text-left">
        <p className="inline-flex h-7 items-center gap-1.5 rounded-full bg-black/40 px-3 text-xs font-bold text-[#ffdf8a] ring-1 ring-[#ffd43b]/35">
          <Trophy className="size-3.5" />
          {regulation.name}
        </p>
        <h1 className="mt-3 font-heading text-[2rem] leading-[0.95] font-black tracking-tight font-wide sm:text-5xl lg:text-6xl">
          Pokémon <span className="text-gradient-gold block pb-1">Champions</span>
        </h1>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-pretty text-white/85 lg:mx-0 lg:mt-3 lg:text-base">
          {t.intro}{" "}
          <strong className="font-bold text-white">{t.teams(format.number(totals.teams))}</strong>{" "}
          {t.source(format.number(totals.tournaments), format.date(regulation.start))}
        </p>
      </div>
      <div className="mt-1 lg:mt-0">
        <Podium entries={podium} />
      </div>
    </section>
  );
}
