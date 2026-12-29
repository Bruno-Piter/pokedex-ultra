"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ErrorState } from "@/components/feedback/error-state";
import { Header } from "@/components/layout/header";
import { PageTransition } from "@/components/layout/page-transition";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { Skeleton } from "@/components/ui/skeleton";
import { BATTLE_DATA_SITE } from "@/lib/data/battle-data";
import type { ChampionsData } from "@/lib/data/champions";
import { EntrySheet } from "@/features/champions/components/entry-sheet";
import { useChampions } from "@/features/champions/hooks/use-champions";
import { defineText } from "@/lib/i18n/language";
import { useFormat, usePageTitle, useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    results: "Tournament results from",
    battleData: "Battle data provided by",
    gameData: "Game data from",
    and: "and",
    updated: (date: string) => `Updated ${date}.`,
    unofficial:
      "Unofficial fan project, not affiliated with Nintendo, Game Freak, Creatures or The Pokémon Company.",
    error: "Couldn't load the Champions data",
    loading: "Loading",
  },
  pt: {
    results: "Resultados de torneios:",
    battleData: "Dados de batalha fornecidos por",
    gameData: "Dados do jogo:",
    and: "e",
    updated: (date) => `Atualizado em ${date}.`,
    unofficial:
      "Projeto de fã, não oficial, sem ligação com Nintendo, Game Freak, Creatures ou The Pokémon Company.",
    error: "Não foi possível carregar os dados do Champions",
    loading: "Carregando",
  },
  ja: {
    results: "大会の結果：",
    battleData: "対戦データ：",
    gameData: "ゲームのデータ：",
    and: "と",
    updated: (date) => `${date}に更新。`,
    unofficial:
      "非公式のファン作品です。任天堂、ゲームフリーク、クリーチャーズ、株式会社ポケモンとは関係ありません。",
    error: "チャンピオンズのデータを読み込めませんでした",
    loading: "読み込み中",
  },
});

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary"
    >
      {children}
    </a>
  );
}

/** Where the numbers come from. Battle Data requires the credit wherever it is used. */
export function ChampionsCredits({ data }: { data?: ChampionsData }) {
  const t = useText(TEXT);
  const format = useFormat();
  return (
    <footer className="mt-10 space-y-1.5 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">
      <p>
        {t.results} <SourceLink href="https://play.limitlesstcg.com">Limitless</SourceLink>.{" "}
        {t.battleData}{" "}
        <SourceLink href={BATTLE_DATA_SITE}>Pokémon Champions Battle Data</SourceLink>.{" "}
        {t.gameData}{" "}
        <SourceLink href="https://pokemonshowdown.com">Pokémon Showdown</SourceLink> {t.and}{" "}
        <SourceLink href="https://pokeapi.co">PokéAPI</SourceLink>.
      </p>
      <p>
        {data ? `${t.updated(format.date(data.source.generatedAt, true))} ` : null}
        {t.unofficial}
      </p>
    </footer>
  );
}

type ChampionsPageProps = {
  /** Browser tab title. */
  tabTitle: string;
  /** For screens below another: phones get a back button in the header. */
  back?: { title: string; onBack: () => void };
  /** Search field, shown in the header. */
  search?: ReactNode;
  /** Page heading; leave it out when the content brings its own <h1>. */
  title?: string;
  description?: (data: ChampionsData) => ReactNode;
  /** Beside the title. */
  actions?: ReactNode;
  /** Below the title, shown even while loading. */
  toolbar?: ReactNode;
  skeleton?: ReactNode;
  children: (data: ChampionsData) => ReactNode;
  className?: string;
};

/** Frame of the Champions screens: header, title, loading and error states, credits. */
export function ChampionsPage({
  tabTitle,
  back,
  search,
  title,
  description,
  actions,
  toolbar,
  skeleton,
  children,
  className,
}: ChampionsPageProps) {
  const t = useText(TEXT);
  usePageTitle(tabTitle);
  const { data, isError, isFetching, refetch } = useChampions();

  return (
    <>
      <Header search={search} page={back} />
      <PageTransition>
        <main
          className={cn(
            "mx-auto w-full max-w-7xl px-safe pt-2 pb-dock lg:pt-6",
            className,
          )}
        >
          {title ? (
            <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
              <div className="min-w-0">
                <h1 className="font-heading text-[1.75rem] leading-tight font-black tracking-tight font-wide lg:text-4xl">
                  {title}
                </h1>
                {description ? (
                  <div className="mt-1 text-sm text-pretty text-muted-foreground">
                    {data ? description(data) : <Skeleton className="h-4 w-56 max-w-full" />}
                  </div>
                ) : null}
              </div>
              {actions}
            </div>
          ) : null}
          {toolbar}

          {data ? (
            children(data)
          ) : isError ? (
            <ErrorState
              title={t.error}
              onRetry={() => void refetch()}
              retrying={isFetching}
            />
          ) : (
            (skeleton ?? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy aria-label={t.loading}>
                {Array.from({ length: 9 }).map((_, index) => (
                  <Skeleton
                    key={index}
                    className="h-24 rounded-3xl"
                    style={{ opacity: 1 - index * 0.09 }}
                  />
                ))}
              </div>
            ))
          )}
          <ChampionsCredits data={data} />
        </main>
      </PageTransition>
      {data ? <EntrySheet data={data} /> : null}
      <ScrollToTop />
    </>
  );
}

export function SeeAllLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="-mr-2 flex h-9 shrink-0 items-center gap-0.5 rounded-xl pr-1 pl-2.5 text-xs font-bold text-primary transition-colors outline-none hover:bg-primary/10 focus-visible:ring-3 focus-visible:ring-ring"
    >
      {children}
      <ChevronRight className="size-4" />
    </Link>
  );
}

export function SectionTitle({
  children,
  action,
  className,
}: {
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", className)}>
      <h2 className="font-heading text-lg font-extrabold tracking-tight sm:text-xl">{children}</h2>
      {action}
    </div>
  );
}
