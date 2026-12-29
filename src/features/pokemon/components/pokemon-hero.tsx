"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useState, ViewTransition, type ReactNode } from "react";
import { FavoriteButton } from "@/features/pokemon/components/favorite";
import { VoiceButtons, VoiceCaption } from "@/features/pokemon/components/listen";
import { PokemonArtwork } from "@/features/pokemon/components/pokemon-artwork";
import { TypeBadge } from "@/features/pokemon/components/type-badge";
import { formatDexNumber } from "@/features/pokemon/utils/format";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    showRegular: "Show regular colors",
    showShiny: "Show shiny colors",
    shinyColors: "Shiny",
    shiny: (name: string) => `Shiny ${name}`,
    previous: (name: string) => `Previous: ${name}`,
    next: (name: string) => `Next: ${name}`,
  },
  pt: {
    showRegular: "Mostrar cores normais",
    showShiny: "Mostrar cores shiny",
    shinyColors: "Shiny",
    shiny: (name) => `${name} shiny`,
    previous: (name) => `Anterior: ${name}`,
    next: (name) => `Próximo: ${name}`,
  },
  ja: {
    showRegular: "通常の色を表示",
    showShiny: "色違いを表示",
    shinyColors: "色違い",
    shiny: (name) => `色違いの${name}`,
    previous: (name) => `前：${name}`,
    next: (name) => `次：${name}`,
  },
});

const SPARKS = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2;
  const distance = 90 + (index % 3) * 26;
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    size: 8 + (index % 4) * 3,
    delay: (index % 4) * 0.03,
  };
});

/** Burst of stars played when switching to the shiny colors. */
function SparkleBurst() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
      {SPARKS.map((spark, index) => (
        <motion.svg
          key={index}
          viewBox="0 0 24 24"
          className="absolute text-amber-200 drop-shadow-[0_0_6px_rgb(252_211_77/0.9)]"
          style={{ width: spark.size, height: spark.size }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
          animate={{ x: spark.x, y: spark.y, scale: [0, 1.2, 0], opacity: [1, 1, 0], rotate: 90 }}
          transition={{ duration: 0.9, delay: spark.delay, ease: "easeOut" }}
        >
          <path fill="currentColor" d="M12 0l2.6 8.4L24 12l-9.4 3.6L12 24l-2.6-8.4L0 12l9.4-3.6z" />
        </motion.svg>
      ))}
    </div>
  );
}

function ShinyToggle({ shiny, onToggle }: { shiny: boolean; onToggle: () => void }) {
  const t = useText(TEXT);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.88 }}
      onClick={onToggle}
      aria-pressed={shiny}
      title={shiny ? t.showRegular : t.showShiny}
      className={cn(
        "flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-white",
        shiny
          ? "bg-amber-300 text-amber-950 shadow-[0_0_26px_-4px_rgb(252_211_77/0.9)]"
          : "bg-black/35 text-white hover:bg-black/50",
      )}
    >
      <motion.span
        animate={shiny ? { rotate: [0, 20, -10, 0], scale: [1, 1.3, 1] } : { rotate: 0 }}
        transition={{ duration: 0.5 }}
        className="flex"
      >
        <Sparkles className="size-4" />
      </motion.span>
      {t.shinyColors}
    </motion.button>
  );
}

function EdgeArrow({ side, label, onClick }: { side: "left" | "right"; label: string; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/20 text-white outline-none focus-visible:ring-3 focus-visible:ring-white active:scale-90 lg:hidden",
        side === "left" ? "left-[calc(0.75rem+var(--frame-x))]" : "right-[calc(0.75rem+var(--frame-x))]",
      )}
    >
      <Icon className="size-5" />
    </button>
  );
}

export type HeroNavigation = {
  /** Neighbors in the list, or null at its ends. */
  prev: { name: string } | null;
  next: { name: string } | null;
  go: (direction: -1 | 1) => void;
};

type PokemonHeroProps = {
  id: number;
  name: string;
  /** National dex number. */
  species: number;
  types: readonly string[];
  sprites: number | undefined;
  subtitle?: ReactNode;
  /** Chips beside the number. */
  badges?: ReactNode;
  /** Below the types. */
  children?: ReactNode;
  navigation?: HeroNavigation;
};

/** Type-colored top of a Pokémon page: artwork, name and types. */
export function PokemonHero({
  id,
  name,
  species,
  types,
  sprites,
  subtitle,
  badges,
  children,
  navigation,
}: PokemonHeroProps) {
  const t = useText(TEXT);
  const number = formatDexNumber(species);
  const [shiny, setShiny] = useState(false);
  const [burst, setBurst] = useState(0);

  const toggleShiny = () => {
    if (!shiny) setBurst((count) => count + 1);
    setShiny(!shiny);
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const swipe = info.offset.x + info.velocity.x * 0.2;
    if (swipe < -90) navigation?.go(1);
    else if (swipe > 90) navigation?.go(-1);
  };

  return (
    <section
      aria-label={name}
      className="type-hero hero-top relative overflow-hidden pb-12 lg:rounded-4xl lg:pb-7 lg:shadow-[0_30px_60px_-30px_color-mix(in_oklab,var(--t1)_70%,black)]"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[calc(var(--hero-pad)-0.5rem)] text-center font-heading text-[8.5rem] leading-none font-black tracking-tighter text-white/14 tabular-nums select-none lg:top-10 lg:text-[9.5rem]"
      >
        {number.replace("#", "")}
      </span>

      <div className="hero-chips z-10 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold whitespace-nowrap">
          <span className="flex h-7 items-center rounded-full bg-black/50 px-2.5 font-heading text-xs tabular-nums">
            {number}
          </span>
          {badges}
        </div>
        <ShinyToggle shiny={shiny} onToggle={toggleShiny} />
      </div>

      <div className="relative">
        {navigation?.prev ? (
          <EdgeArrow side="left" label={t.previous(navigation.prev.name)} onClick={() => navigation.go(-1)} />
        ) : null}
        {navigation?.next ? (
          <EdgeArrow side="right" label={t.next(navigation.next.name)} onClick={() => navigation.go(1)} />
        ) : null}

        <div className="relative mx-auto -mt-1 aspect-square w-[min(66vw,17.5rem)] lg:mt-1 lg:w-[19.5rem]">
          <div aria-hidden className="hero-rays absolute -inset-[28%] rounded-full" />
          <div
            aria-hidden
            className="absolute inset-x-[18%] bottom-[2%] h-[9%] rounded-[50%] bg-black/45 blur-lg"
          />
          <motion.div
            drag={navigation ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.35}
            onDragEnd={handleDragEnd}
            className="relative size-full cursor-grab touch-pan-y active:cursor-grabbing"
          >
            <div className="relative size-full animate-float">
              <ViewTransition name={`pokemon-art-${id}`} share="morph" default="none">
                <div className="relative size-full">
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.div
                      key={shiny ? "shiny" : "regular"}
                      initial={{ opacity: 0, scale: 0.88, filter: "blur(6px)" }}
                      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, scale: 1.08, filter: "blur(6px)" }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0"
                    >
                      <PokemonArtwork
                        id={id}
                        alt={shiny ? t.shiny(name) : name}
                        flags={sprites}
                        shiny={shiny}
                        sizes="(min-width: 1024px) 312px, 280px"
                        eager
                        className="drop-shadow-[0_18px_24px_rgb(0_0_0/0.4)]"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </ViewTransition>
            </div>
          </motion.div>
          <AnimatePresence>{burst > 0 && shiny ? <SparkleBurst key={burst} /> : null}</AnimatePresence>
          <FavoriteButton
            id={id}
            name={name}
            className="absolute bottom-0 -left-[13%] z-10 lg:-left-1"
          />
        </div>
      </div>

      <div className="relative z-10 mt-2 px-safe text-center">
        <h1 className="font-heading text-[2rem] leading-[1.05] font-black tracking-tight text-balance font-wide lg:text-[2.4rem]">
          {name}
        </h1>
        {subtitle ? <p className="mt-1 text-sm font-medium text-white/85">{subtitle}</p> : null}
        <div className="mt-3 flex justify-center gap-2">
          {types.map((type) => (
            <TypeBadge key={type} type={type} size="lg" className="ring-white/35" />
          ))}
        </div>
        <VoiceButtons species={species} name={name} className="mt-4" />
        <VoiceCaption species={species} />
        {children}
      </div>
    </section>
  );
}

/** Small chip for the hero's top row. */
export function HeroChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("flex h-7 items-center gap-1 rounded-full bg-black/40 px-2.5", className)}>
      {children}
    </span>
  );
}
