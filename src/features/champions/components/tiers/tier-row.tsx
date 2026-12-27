import type { CSSProperties, ReactNode } from "react";

/** Colored label on the left, its Pokémon on the right. */
export function TierRow({
  label,
  caption,
  color,
  children,
}: {
  /** Letter or number, with an optional line under it. */
  label: ReactNode;
  caption?: string;
  color: string;
  children: ReactNode;
}) {
  return (
    <section
      className="glass-panel flex gap-2.5 rounded-[1.75rem] p-2.5 sm:gap-3.5 sm:p-3"
      style={{ "--t1": color } as CSSProperties}
    >
      <h2
        className="flex w-13 shrink-0 flex-col rounded-[1.25rem] text-center text-[#1a0a10] shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] sm:w-20"
        style={{ background: color }}
      >
        {/* Centered, but always on screen while a tall tier scrolls by. */}
        <span className="sticky top-[calc(var(--header-h,4rem)+0.75rem)] bottom-[calc(var(--dock-h)+0.75rem)] my-auto flex flex-col gap-1 py-3">
          <span className="font-heading text-[2rem] leading-none font-black font-wide sm:text-5xl">
            {label}
          </span>
          {caption ? (
            <span className="text-[10px] leading-tight font-bold sm:text-xs">{caption}</span>
          ) : null}
        </span>
      </h2>
      <ul className="grid min-w-0 flex-1 grid-cols-3 gap-2 min-[480px]:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 lg:gap-2.5">
        {children}
      </ul>
    </section>
  );
}
