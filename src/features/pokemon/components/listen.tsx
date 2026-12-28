"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Square, Volume2 } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef } from "react";
import { voiceQuery } from "@/features/pokemon/api/queries";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";
import { timeWords } from "@/lib/voice/captions";
import { getVoiceLevel, speak, stopVoice, useVoice } from "@/lib/voice/player";
import { recordingUrl } from "@/lib/voice/recordings";

const TEXT = defineText({
  en: {
    listen: (name: string) => `Listen to ${name}'s entry in Portuguese`,
    stop: "Stop reading",
    failed: "Couldn't play this entry. Check your connection and try again.",
  },
  pt: {
    listen: (name) => `Ouvir a descrição de ${name}`,
    stop: "Parar a leitura",
    failed: "Não foi possível tocar a descrição. Confira sua conexão e tente de novo.",
  },
});

type ListenButtonProps = {
  /** National dex number: forms share the entry of their species. */
  species: number;
  name: string;
  className?: string;
};

/** Lens that reads the entry aloud, in Portuguese. */
export function ListenButton({ species, name, className }: ListenButtonProps) {
  const t = useText(TEXT);
  const ref = useRef<HTMLButtonElement>(null);
  const queryClient = useQueryClient();
  const { theme } = useTheme();
  const voice = useVoice();
  const status = voice.species === species ? voice.status : "idle";
  const active = status === "loading" || status === "playing";

  // Leaving the page or going to the next Pokémon stops the voice.
  useEffect(() => stopVoice, [species]);

  useEffect(() => {
    const button = ref.current;
    if (status !== "playing" || !button) return;
    let frame = requestAnimationFrame(function glow() {
      button.style.setProperty("--level", getVoiceLevel().toFixed(2));
      frame = requestAnimationFrame(glow);
    });
    return () => {
      cancelAnimationFrame(frame);
      button.style.removeProperty("--level");
    };
  }, [status]);

  const toggle = () => {
    if (active) {
      stopVoice();
      return;
    }
    void speak(species, theme, async () => {
      const entry = (await queryClient.ensureQueryData(voiceQuery()))[species];
      if (!entry) throw new Error(`No voice entry for ${species}`);
      return recordingUrl(species, entry[1]);
    });
  };

  const Icon = active ? Square : Volume2;
  const label = active ? t.stop : t.listen(name);
  return (
    <button
      ref={ref}
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      data-status={status}
      className={cn(
        "lens listen flex size-13 items-center justify-center text-white outline-none focus-visible:ring-4 focus-visible:ring-white active:scale-92",
        className,
      )}
    >
      <Icon className={cn("drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)]", active ? "size-4 fill-current" : "size-6")} />
    </button>
  );
}

/** What is being read, with each word lighting up as it is said. */
export function VoiceCaption({ species }: { species: number }) {
  const t = useText(TEXT);
  const ref = useRef<HTMLDivElement>(null);
  const { status, species: current, delay, duration } = useVoice();
  const text = useQuery(voiceQuery()).data?.[species]?.[0];
  const words = useMemo(() => (text ? timeWords(text) : []), [text]);
  const open = current === species && status !== "idle";
  const playing = status === "playing";

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          ref={ref}
          variants={{ closed: { height: 0, opacity: 0 }, open: { height: "auto", opacity: 1 } }}
          initial="closed"
          animate="open"
          exit="closed"
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          // On small phones the dock would cover the last lines.
          onAnimationComplete={(step) => {
            if (step === "open") ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
          }}
          className="scroll-mb-[calc(var(--dock-h)+0.75rem)] overflow-hidden"
        >
          <div className="mx-auto mt-4 max-w-md rounded-2xl bg-black/50 px-4 py-3 text-left text-[15px] leading-relaxed font-medium text-white">
            {status === "failed" ? (
              <p role="status">{t.failed}</p>
            ) : (
              <p lang="pt-BR">
                {words.map(({ word, at }, index) => (
                  <span
                    key={index}
                    className="said"
                    data-on={playing || undefined}
                    style={playing ? { animationDelay: `${(delay + at * duration).toFixed(2)}s` } : undefined}
                  >
                    {word}{" "}
                  </span>
                ))}
              </p>
            )}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
