"use client";

import { Popover } from "@base-ui/react/popover";
import { Check, Palette } from "lucide-react";
import { Segmented } from "@/components/ui/segmented";
import { useMounted } from "@/hooks/use-mounted";
import { useThemeSwitch } from "@/hooks/use-theme-switch";
import { THEMES } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useArtworkMode, type ArtworkMode } from "@/providers/artwork-provider";

const ARTWORK_OPTIONS: { value: ArtworkMode; label: string }[] = [
  { value: "official", label: "Artwork" },
  { value: "pixel", label: "Pixel art" },
];

/** Tiny mock of the app in the theme's own colors. */
function ThemePreview({ theme }: { theme: (typeof THEMES)[number] }) {
  const { card, accent, brand } = theme.preview;
  return (
    <span
      aria-hidden
      className="relative block h-14 w-full overflow-hidden rounded-xl ring-1 ring-black/10 ring-inset"
      style={{
        background: `radial-gradient(90% 120% at 0% 0%, color-mix(in oklab, ${accent} 38%, transparent), transparent 60%), radial-gradient(80% 100% at 100% 0%, color-mix(in oklab, ${brand} 30%, transparent), transparent 60%), ${theme.background}`,
      }}
    >
      <span className="absolute top-2 left-2 h-1.5 w-7 rounded-full" style={{ background: accent }} />
      <span
        className="absolute bottom-2 left-2 h-5 w-7 rounded-md"
        style={{ background: `linear-gradient(160deg, ${accent}, ${card})` }}
      />
      <span
        className="absolute bottom-2 left-10.5 h-5 w-7 rounded-md"
        style={{ background: `linear-gradient(160deg, ${brand}, ${card})` }}
      />
    </span>
  );
}

export function AppearanceMenu() {
  const mounted = useMounted();
  const { theme, switchTheme } = useThemeSwitch();
  const { mode, setMode } = useArtworkMode();

  return (
    <Popover.Root>
      <Popover.Trigger
        className="flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring data-[popup-open]:bg-muted data-[popup-open]:text-foreground"
        aria-label="Appearance"
        title="Appearance"
      >
        <Palette className="size-5" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-[110] outline-none">
          <Popover.Popup className="w-[min(19rem,calc(100vw-2rem))] origin-[var(--transform-origin)] rounded-3xl border border-border bg-popover p-4 text-popover-foreground shadow-2xl outline-none transition-[transform,opacity] duration-200 ease-[var(--ease-out-expo)] data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <Popover.Title className="font-heading text-sm font-bold">Theme</Popover.Title>
            <div role="radiogroup" aria-label="Theme" className="mt-2.5 grid grid-cols-2 gap-2">
              {THEMES.map((option) => {
                const active = mounted && theme === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={(event) => switchTheme(option.id, event.currentTarget)}
                    className={cn(
                      "rounded-2xl p-1.5 text-left ring-1 transition-[background-color,box-shadow,transform] outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95",
                      active ? "bg-accent ring-2 ring-primary" : "ring-border hover:bg-muted/60",
                    )}
                  >
                    <ThemePreview theme={option} />
                    <span className="flex items-center justify-between px-1 pt-1.5 pb-0.5 text-xs font-semibold">
                      {option.label}
                      {active ? <Check className="size-3.5 text-primary" strokeWidth={3} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 font-heading text-sm font-bold">Sprites</p>
            <Segmented
              label="Sprite style"
              options={ARTWORK_OPTIONS}
              value={mounted ? mode : "official"}
              onChange={setMode}
              className="mt-2.5"
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
