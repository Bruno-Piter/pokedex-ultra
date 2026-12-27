import { cn } from "@/lib/utils";

/** Eyes and mouth of the Rotom Dex, which blinks from time to time. */
function RotomFace() {
  return (
    <svg viewBox="0 0 132 72" className="brand-face size-full" aria-hidden>
      {[34, 98].map((x) => (
        <g key={x} className="brand-eye" stroke="#4a0d12" strokeWidth="5">
          <ellipse cx={x} cy="33" rx="25" ry="29" fill="#f3fdff" />
          <circle cx={x} cy="34" r="16" fill="#1f86f5" stroke="none" />
          <circle cx={x} cy="35" r="8" fill="#062457" stroke="none" />
          <circle cx={x - 7} cy="25" r="6" fill="#fff" stroke="none" />
        </g>
      ))}
      <path d="M54 54q12 18 24 0Z" fill="#4a0d12" stroke="#4a0d12" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Lens of the current Pokédex, at the top of the app. CSS draws it by theme
 * (styles/dex.css and styles/shell.css), so it never flickers while the page loads.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("brand-mark relative block shrink-0", className)}>
      <span aria-hidden className="lens brand-lens" />
      <RotomFace />
    </span>
  );
}

/** The three lights beside the lens. */
export function DexLights() {
  return (
    <span aria-hidden className="dex-lights">
      <i />
      <i />
      <i />
    </span>
  );
}
