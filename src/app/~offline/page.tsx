import type { Metadata } from "next";
import { PokeballMark } from "@/components/brand/pokeball";
import { RetryButton } from "./retry-button";

export const metadata: Metadata = {
  title: "Offline",
};

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6 text-center">
      <PokeballMark className="size-24 opacity-80 grayscale" />
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-bold">You&apos;re offline</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          This page hasn&apos;t been saved for offline use yet. Pokémon you&apos;ve already
          opened stay available — reconnect to load the rest.
        </p>
      </div>
      <RetryButton />
    </main>
  );
}
