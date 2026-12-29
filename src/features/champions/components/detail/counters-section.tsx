"use client";

import { Shield, Wind } from "lucide-react";
import { useMemo } from "react";
import { ChampionsLink } from "@/features/champions/components/champions-link";
import { PokemonAvatar } from "@/features/champions/components/pokemon-tile";
import { getCounters, type Counter, type CounterReason } from "@/features/champions/utils/counters";
import { PanelSection } from "@/features/pokemon/components/detail/panel-section";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { formatMultiplier } from "@/features/pokemon/utils/type-effectiveness";
import { TYPE_NAMES } from "@/features/pokemon/utils/type-names";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    title: "Best counters",
    note: (name: string, games: string) =>
      `Who does best against ${name}, by moves, types, Speed and ${games} tournament games.`,
    noteWithoutGames: (name: string) => `Who does best against ${name}, by moves, types and Speed.`,
    hits: (move: string, times: string) => `${move} ${times}`,
    resists: (type: string) => `Resists ${type}`,
    immune: (type: string) => `Immune to ${type}`,
    faster: "Faster",
    result: (rate: string, games: string, expected: string) =>
      rate === expected
        ? `Wins ${rate} of ${games} games, as expected`
        : `Wins ${rate} of ${games} games; ${expected} expected`,
    noResult: "Too few games between them to compare",
    footnote:
      "Games of teams with one against teams with the other. The expected rate comes from how often each of them usually wins. With six Pokémon on each team, small differences already say something.",
  },
  pt: {
    title: "Melhores counters",
    note: (name, games) =>
      `Quem vai melhor contra ${name}, por golpes, tipos, Velocidade e ${games} partidas de torneio.`,
    noteWithoutGames: (name) => `Quem vai melhor contra ${name}, por golpes, tipos e Velocidade.`,
    hits: (move, times) => `${move} ${times}`,
    resists: (type) => `Resiste a ${type}`,
    immune: (type) => `Imune a ${type}`,
    faster: "Mais rápido",
    result: (rate, games, expected) =>
      rate === expected
        ? `Vence ${rate} de ${games} partidas, como esperado`
        : `Vence ${rate} de ${games} partidas; o esperado era ${expected}`,
    noResult: "Poucas partidas entre os dois para comparar",
    footnote:
      "Partidas de times com um contra times com o outro. O esperado vem de quanto cada um costuma vencer. Com seis Pokémon em cada time, uma diferença pequena já diz algo.",
  },
  ja: {
    title: "有利なポケモン",
    note: (name, games) => `技、タイプ、素早さと大会の${games}試合から選んだ、${name}に強いポケモンです。`,
    noteWithoutGames: (name) => `技、タイプ、素早さから選んだ、${name}に強いポケモンです。`,
    hits: (move, times) => `${move} ${times}`,
    resists: (type) => `${type}に強い`,
    immune: (type) => `${type}無効`,
    faster: "素早い",
    result: (rate, games, expected) =>
      rate === expected
        ? `${games}試合で勝率${rate}（予想どおり）`
        : `${games}試合で勝率${rate}（予想は${expected}）`,
    noResult: "2匹の対戦が少なく、比べられません",
    footnote:
      "それぞれがいるチーム同士の試合です。予想は、2匹のふだんの勝率から出しています。1チーム6匹なので、小さな差にも意味があります。",
  },
});

function Reason({ reason, data }: { reason: CounterReason; data: ChampionsData }) {
  const t = useText(TEXT);
  const types = useText(TYPE_NAMES);
  return (
    <span className="flex h-6 items-center gap-1 rounded-full bg-muted pr-2.5 pl-1 text-[11px] font-semibold">
      {reason.kind === "faster" ? (
        <>
          <Wind className="ml-1 size-3.5 text-primary" />
          {t.faster}
        </>
      ) : reason.kind === "hits" ? (
        <>
          <TypeIcon type={reason.type} className="size-4.5" />
          {t.hits(data.moves.get(reason.move)?.name ?? reason.move, formatMultiplier(reason.multiplier))}
        </>
      ) : (
        <>
          <Shield className="ml-1 size-3.5 text-primary" />
          {(reason.multiplier === 0 ? t.immune : t.resists)(types[reason.type] ?? reason.type)}
        </>
      )}
    </span>
  );
}

function CounterRow({ counter, data }: { counter: Counter; data: ChampionsData }) {
  const t = useText(TEXT);
  const format = useFormat();
  const { pokemon, reasons, result } = counter;
  return (
    <ChampionsLink
      pokemon={pokemon}
      className="flex h-full items-start gap-3 rounded-2xl p-2 transition-colors outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring"
    >
      <PokemonAvatar pokemon={pokemon} className="size-12" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">{pokemon.name}</span>
        <span className="mt-1.5 flex flex-wrap gap-1">
          {reasons.map((reason) => (
            <Reason
              key={reason.kind === "resists" ? reason.type : reason.kind}
              reason={reason}
              data={data}
            />
          ))}
        </span>
        <span className="mt-1.5 block text-xs text-pretty text-muted-foreground tabular-nums">
          {result
            ? t.result(
                format.share(result.winRate),
                format.number(result.games),
                format.share(result.expected),
              )
            : t.noResult}
        </span>
      </span>
    </ChampionsLink>
  );
}

/** Who to bring against a Pokémon, and why. */
export function CountersSection({ data, pokemon }: { data: ChampionsData; pokemon: ChampionsPokemon }) {
  const t = useText(TEXT);
  const format = useFormat();
  const counters = useMemo(() => getCounters(data, pokemon), [data, pokemon]);
  const { games } = data.matchups;
  if (counters.length === 0) return null;
  return (
    <PanelSection
      title={t.title}
      description={games > 0 ? t.note(pokemon.name, format.number(games)) : t.noteWithoutGames(pokemon.name)}
    >
      <ul className="-mx-2 grid gap-1 md:grid-cols-2">
        {counters.map((counter) => (
          <li key={counter.pokemon.id}>
            <CounterRow counter={counter} data={data} />
          </li>
        ))}
      </ul>
      {counters.some(({ result }) => result) ? (
        <p className="mt-3 text-[11px] leading-relaxed text-pretty text-muted-foreground">{t.footnote}</p>
      ) : null}
    </PanelSection>
  );
}
