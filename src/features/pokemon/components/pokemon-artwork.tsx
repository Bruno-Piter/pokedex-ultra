"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { getSpriteAttempts, type SpriteStyle } from "@/features/pokemon/utils/sprites";
import { useArtworkMode } from "@/providers/artwork-provider";
import { cn } from "@/lib/utils";

/** Image already on screen for each sprite, shown while another size of it loads. */
const shown = new Map<string, string>();

type PokemonArtworkProps = {
  id: number;
  alt: string;
  /** Sprite availability flags from the catalog (skips missing images). */
  flags?: number;
  shiny?: boolean;
  /** Overrides the global official/pixel setting. */
  style?: SpriteStyle;
  sizes: string;
  /** Load right away: for images visible as soon as the page opens. */
  eager?: boolean;
  className?: string;
};

/**
 * Pokémon sprite that fills its (relatively positioned) parent. Tries each
 * image in turn and ends in a Poké Ball placeholder. Fades in once loaded, unless
 * another page has already shown it.
 */
export function PokemonArtwork({
  id,
  alt,
  flags,
  shiny = false,
  style,
  sizes,
  eager,
  className,
}: PokemonArtworkProps) {
  // Decided once: lists stop marking their first items as urgent after a moment.
  const [urgent] = useState(eager);
  const { mode } = useArtworkMode();
  const spriteStyle: SpriteStyle = style ?? (mode === "pixel" ? "pixel" : "artwork");
  const attempts = useMemo(
    () => getSpriteAttempts(id, spriteStyle, { shiny, flags }),
    [id, spriteStyle, shiny, flags],
  );

  const sourceKey = `${id}:${spriteStyle}:${shiny}`;
  const start = () => ({
    key: sourceKey,
    attempt: 0,
    loaded: false,
    preview: shown.get(sourceKey),
  });
  const [state, setState] = useState(start);
  // Reset when the Pokémon or sprite style changes (derived state, no effect).
  if (state.key !== sourceKey) setState(start());

  const current = attempts[state.attempt];
  if (!current) {
    return <PokeballPlaceholder className={className} />;
  }

  return (
    <Image
      key={`${current.src}:${current.unoptimized}`}
      src={current.src}
      alt={alt}
      fill
      sizes={sizes}
      loading={urgent ? "eager" : "lazy"}
      fetchPriority={urgent ? "high" : undefined}
      unoptimized={current.unoptimized}
      draggable={false}
      data-loaded={state.loaded || state.preview !== undefined}
      style={
        state.preview && !state.loaded
          ? { background: `center / contain no-repeat url("${state.preview}")` }
          : undefined
      }
      onLoad={({ currentTarget }) => {
        shown.set(sourceKey, currentTarget.currentSrc);
        setState((prev) => ({ ...prev, loaded: true }));
      }}
      onError={() =>
        setState((prev) => ({
          ...prev,
          attempt: prev.attempt + 1,
          loaded: false,
        }))
      }
      className={cn(
        "object-contain opacity-0 transition-opacity duration-300 select-none data-[loaded=true]:opacity-100",
        current.pixel && "image-rendering-pixelated",
        className,
      )}
    />
  );
}

export function PokeballPlaceholder({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden
      className={cn("absolute inset-0 m-auto size-1/2 text-muted-foreground/25", className)}
    >
      <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="8" />
      <path d="M6 50h88" stroke="currentColor" strokeWidth="8" />
      <circle
        cx="50"
        cy="50"
        r="13"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="8"
      />
    </svg>
  );
}
