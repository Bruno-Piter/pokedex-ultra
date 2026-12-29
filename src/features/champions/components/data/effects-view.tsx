"use client";

import { ChampionsPage } from "@/features/champions/components/champions-page";
import { DataNav } from "@/features/champions/components/data/data-nav";
import { EffectCard } from "@/features/champions/components/effect-card";
import { EFFECT_GROUPS } from "@/features/champions/utils/effects";
import { defineText } from "@/lib/i18n/language";
import { useLanguage } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    tabTitle: "Champions Effects",
    heading: "Battle effects in Pokémon Champions",
    kinds: "Kinds of effect",
  },
  pt: {
    tabTitle: "Efeitos do Champions",
    heading: "Efeitos de batalha no Pokémon Champions",
    kinds: "Tipos de efeito",
  },
  ja: {
    tabTitle: "チャンピオンズの効果",
    heading: "ポケモンチャンピオンズの対戦の効果",
    kinds: "効果の種類",
  },
});

export function EffectsView() {
  const [language] = useLanguage();
  const t = TEXT[language];
  return (
    <ChampionsPage
      tabTitle={t.tabTitle}
      toolbar={
        <>
          <h1 className="sr-only">{t.heading}</h1>
          <DataNav />
          <nav
            aria-label={t.kinds}
            className="no-scrollbar -mx-(--page-x) flex gap-1.5 overflow-x-auto px-(--page-x) pb-4"
          >
            {EFFECT_GROUPS.map(({ id, title }) => (
              <a
                key={id}
                href={`#${id}`}
                className="flex h-9 shrink-0 items-center rounded-full border border-border bg-card/80 px-3.5 text-xs font-semibold transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
              >
                {title[language]}
              </a>
            ))}
          </nav>
        </>
      }
    >
      {(data) => (
        <div className="space-y-9">
          {EFFECT_GROUPS.map(({ id, title, note, effects }) => (
            <section key={id} id={id} className="scroll-mt-[calc(var(--header-h,4rem)+1rem)]">
              <h2 className="font-heading text-xl font-extrabold tracking-tight">{title[language]}</h2>
              <p className="mt-0.5 mb-3 text-sm text-pretty text-muted-foreground">{note[language]}</p>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {effects.map((effect) => (
                  <EffectCard key={effect.id} effect={effect} data={data} className="glass-panel" />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </ChampionsPage>
  );
}
