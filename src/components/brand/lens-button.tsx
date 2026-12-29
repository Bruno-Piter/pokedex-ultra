"use client";

import { Lens } from "@/components/brand/lens";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { stopVoice } from "@/lib/voice/player";

const TEXT = defineText({
  en: { close: "Close the Pokédex" },
  pt: { close: "Fechar a Pokédex" },
  ja: { close: "図鑑を閉じる" },
});

/** Lens at the top of the app: pressing it closes the device. */
export function LensButton() {
  const t = useText(TEXT);
  return (
    <button
      type="button"
      onClick={() => {
        stopVoice();
        window.pokedexLaunch.close();
      }}
      aria-label={t.close}
      title={t.close}
      className="brand-mark relative block shrink-0 rounded-full transition-transform duration-500 ease-[var(--ease-spring)] outline-none hover:scale-110 hover:rotate-[-18deg] focus-visible:ring-3 focus-visible:ring-ring active:scale-90"
    >
      <Lens />
    </button>
  );
}
