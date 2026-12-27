import { useId } from "react";
import { cn } from "@/lib/utils";

/** Shapes of the app symbol on a 100×100 canvas (also in scripts/build-icons.mjs). */
export const POKEBALL_SHAPES = {
  top: "M50 2a48 48 0 0 1 47.8 43.6H71.2a21.7 21.7 0 0 0-42.4 0H2.2A48 48 0 0 1 50 2Z",
  bottom: "M97.8 54.4a48 48 0 0 1-95.6 0h26.6a21.7 21.7 0 0 0 42.4 0Z",
  gloss:
    "M14.5 33.5A39 39 0 0 1 41 11.6c1.9-.5 2.7 1.9.9 2.7a47 47 0 0 0-23.2 21c-1.3 2.3-5.1.8-4.2-1.8Z",
} as const;

/** Gradients used by the symbol; `prefix` keeps ids unique per instance. */
export function PokeballGradients({ prefix }: { prefix: string }) {
  return (
    <defs>
      <linearGradient id={`${prefix}-top`} x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0" stopColor="#ff7a6b" />
        <stop offset="0.45" stopColor="#ff3355" />
        <stop offset="1" stopColor="#c90f4b" />
      </linearGradient>
      <linearGradient id={`${prefix}-bottom`} x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#b9bdf0" />
      </linearGradient>
      <radialGradient id={`${prefix}-lens`} cx="0.36" cy="0.32" r="0.8">
        <stop offset="0" stopColor="#d8fbff" />
        <stop offset="0.4" stopColor="#4fdcff" />
        <stop offset="1" stopColor="#1668f0" />
      </radialGradient>
    </defs>
  );
}

/** App symbol: the same drawing as the installed icon and the splash screen. */
export function PokeballMark({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={cn("size-10 shrink-0", className)}>
      <PokeballGradients prefix={id} />
      <path fill={`url(#${id}-top)`} d={POKEBALL_SHAPES.top} />
      <path fill={`url(#${id}-bottom)`} d={POKEBALL_SHAPES.bottom} />
      <path fill="#fff" fillOpacity="0.4" d={POKEBALL_SHAPES.gloss} />
      <circle cx="50" cy="50" r="15.6" fill={`url(#${id}-lens)`} />
      <circle cx="44.8" cy="44.4" r="3.8" fill="#fff" fillOpacity="0.92" />
    </svg>
  );
}

/** Outline version that takes the text color, for navigation. */
export function PokeballIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
      className={cn("size-5 shrink-0", className)}
    >
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="M2.6 12H9M15 12h6.4" />
    </svg>
  );
}
