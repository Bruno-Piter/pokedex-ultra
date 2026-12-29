"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Square, Volume2 } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef } from "react";
import { voiceQuery } from "@/features/pokemon/api/queries";
import { DEFAULT_LANGUAGE, defineText, LANGUAGES, type Language } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";
import { timeWords } from "@/lib/voice/captions";
import { getVoiceLevel, speak, stopVoice, useVoice } from "@/lib/voice/player";
import { recordingUrl } from "@/lib/voice/recordings";

const TEXT = defineText({
  en: {
    voices: "Listen to the entry",
    listen: {
      pt: (name: string) => `Listen to ${name}'s entry in Portuguese`,
      en: (name: string) => `Listen to ${name}'s entry in English`,
      ja: (name: string) => `Listen to ${name}'s entry in Japanese`,
    },
    stop: "Stop reading",
    failed: "Couldn't play this entry. Check your connection and try again.",
  },
  pt: {
    voices: "Ouvir a descrição",
    listen: {
      pt: (name) => `Ouvir a descrição de ${name} em português`,
      en: (name) => `Ouvir a descrição de ${name} em inglês`,
      ja: (name) => `Ouvir a descrição de ${name} em japonês`,
    },
    stop: "Parar a leitura",
    failed: "Não foi possível tocar a descrição. Confira sua conexão e tente de novo.",
  },
  ja: {
    voices: "説明を聞く",
    listen: {
      pt: (name) => `${name}の説明をポルトガル語で聞く`,
      en: (name) => `${name}の説明を英語で聞く`,
      ja: (name) => `${name}の説明を日本語で聞く`,
    },
    stop: "読み上げを止める",
    failed: "説明を再生できませんでした。接続を確かめて、もう一度試してください。",
  },
});

const VOICES: { language: Language; label: string }[] = [
  { language: "pt", label: "PT" },
  { language: "en", label: "EN" },
  { language: "ja", label: "JP" },
];

type VoiceButtonsProps = {
  /** National dex number: forms share the entry of their species. */
  species: number;
  name: string;
  className?: string;
};

/** Lenses that read the entry aloud, one for each language whatever the app is in. */
export function VoiceButtons({ species, name, className }: VoiceButtonsProps) {
  const t = useText(TEXT);

  // Leaving the page or going to the next Pokémon stops the voice.
  useEffect(() => stopVoice, [species]);

  return (
    <div role="group" aria-label={t.voices} className={cn("flex justify-center gap-4", className)}>
      {VOICES.map((voice) => (
        <VoiceButton key={voice.language} species={species} name={name} {...voice} />
      ))}
    </div>
  );
}

function VoiceButton({
  species,
  name,
  language,
  label,
}: {
  species: number;
  name: string;
  language: Language;
  label: string;
}) {
  const t = useText(TEXT);
  const ref = useRef<HTMLButtonElement>(null);
  const queryClient = useQueryClient();
  const { theme } = useTheme();
  const voice = useVoice();
  const status = voice.species === species && voice.language === language ? voice.status : "idle";
  const active = status === "loading" || status === "playing";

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
    void speak(species, language, theme, async () => {
      const entry = (await queryClient.ensureQueryData(voiceQuery(language)))[species];
      if (!entry) throw new Error(`No voice entry for ${species} in ${language}`);
      return recordingUrl(language, species, entry[1]);
    });
  };

  const Icon = active ? Square : Volume2;
  const action = active ? t.stop : t.listen[language](name);
  return (
    <button
      ref={ref}
      type="button"
      onClick={toggle}
      aria-label={action}
      title={action}
      data-status={status}
      className="lens listen relative z-0 flex size-13 flex-col items-center justify-center gap-0.5 text-white outline-none focus-visible:ring-4 focus-visible:ring-white active:scale-92"
    >
      <Icon className={cn("size-5 drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)]", active && "scale-75 fill-current")} />
      <span className="text-[11px] leading-none font-black tracking-wide text-shadow-[0_1px_2px_rgb(0_0_0/0.7)]">
        {label}
      </span>
    </button>
  );
}

/** What is being read, with each word lighting up as it is said. */
export function VoiceCaption({ species }: { species: number }) {
  const t = useText(TEXT);
  const ref = useRef<HTMLDivElement>(null);
  const { status, species: current, language: spoken, delay, duration } = useVoice();
  const open = current === species && status !== "idle";
  const language = spoken ?? DEFAULT_LANGUAGE;
  const text = useQuery({ ...voiceQuery(language), enabled: open }).data?.[species]?.[0];
  const words = useMemo(() => (text ? timeWords(text, language) : []), [text, language]);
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
              <p key={language} lang={LANGUAGES[language].tag}>
                {words.map(({ word, at }, index) => (
                  <span
                    key={index}
                    className="said"
                    data-on={playing || undefined}
                    style={playing ? { animationDelay: `${(delay + at * duration).toFixed(2)}s` } : undefined}
                  >
                    {word}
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
