"use client";

import { RefreshCw } from "lucide-react";
import { PokeballMark } from "@/components/brand/pokeball";
import { defineText } from "@/lib/i18n/language";
import { usePageTitle, useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    page: "Offline",
    title: "You're offline",
    message:
      "This page hasn't been saved for offline use yet. Pokémon you've already opened stay available — reconnect to load the rest.",
    retry: "Try again",
  },
  pt: {
    page: "Sem conexão",
    title: "Você está sem conexão",
    message:
      "Esta página ainda não foi salva para uso sem internet. Os Pokémon que você já abriu continuam disponíveis; reconecte para carregar o resto.",
    retry: "Tentar de novo",
  },
  ja: {
    page: "オフライン",
    title: "オフラインです",
    message:
      "このページは、まだオフライン用に保存されていません。一度開いたポケモンはそのまま見られます。続きは、インターネットにつないでから開いてください。",
    retry: "もう一度試す",
  },
});

export function OfflineView() {
  const t = useText(TEXT);
  usePageTitle(t.page);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6 text-center">
      <PokeballMark className="size-24 opacity-80 grayscale" />
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-bold">{t.title}</h1>
        <p className="max-w-sm text-sm text-muted-foreground">{t.message}</p>
      </div>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="flex h-11 items-center gap-2 rounded-2xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-transform active:scale-95"
      >
        <RefreshCw className="size-4" />
        {t.retry}
      </button>
    </main>
  );
}
