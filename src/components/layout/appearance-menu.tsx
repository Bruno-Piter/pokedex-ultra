"use client";

import { Popover } from "@base-ui/react/popover";
import { Check, Palette, Volume2, VolumeX } from "lucide-react";
import { useState, type ReactNode } from "react";
import { DexIcon } from "@/components/brand/dex-icon";
import { Segmented, type SegmentedOption } from "@/components/ui/segmented";
import { useCloseOnBack } from "@/hooks/use-close-on-back";
import { useMounted } from "@/hooks/use-mounted";
import { useSound, type SoundMode } from "@/hooks/use-sound";
import { useThemeSwitch } from "@/hooks/use-theme-switch";
import { THEMES, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useArtworkMode, type ArtworkMode } from "@/providers/artwork-provider";

const ARTWORK_OPTIONS: SegmentedOption<ArtworkMode>[] = [
  { value: "official", label: "Artwork" },
  { value: "pixel", label: "Pixel art" },
];

const SOUND_OPTIONS: SegmentedOption<SoundMode>[] = [
  { value: "on", label: <Volume2 className="size-4" />, ariaLabel: "Opening sound on" },
  { value: "off", label: <VolumeX className="size-4" />, ariaLabel: "Opening sound off" },
];

function ThemeOption({
  theme,
  active,
  onSelect,
}: {
  theme: Theme;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={cn(
        "relative rounded-2xl p-1.5 ring-1 transition-[background-color,box-shadow,transform] outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95",
        active ? "bg-accent ring-2 ring-primary" : "ring-border hover:bg-muted/60",
      )}
    >
      <DexIcon dex={theme.id} className="mx-auto h-[4.75rem] rounded-[8px] ring-1 ring-black/15" />
      <span className="-mx-1 block pt-1.5 pb-0.5 text-center text-[11px] leading-tight font-semibold tracking-tight">
        {theme.label}
      </span>
      {active ? (
        <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
          <Check className="size-3" strokeWidth={3.5} />
        </span>
      ) : null}
    </button>
  );
}

function GroupTitle({ children, note }: { children: ReactNode; note?: string }) {
  return (
    <p className="flex items-baseline justify-between gap-2 font-heading text-sm font-bold">
      {children}
      {note ? (
        <span className="font-sans text-[11px] font-medium text-muted-foreground">{note}</span>
      ) : null}
    </p>
  );
}

export function AppearanceMenu() {
  const [open, setOpen] = useState(false);
  const mounted = useMounted();
  const { theme, switchTheme } = useThemeSwitch();
  const { mode, setMode } = useArtworkMode();
  const [sound, setSound] = useSound();

  useCloseOnBack(open, () => setOpen(false));

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        className="flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring data-[popup-open]:bg-muted data-[popup-open]:text-foreground"
        aria-label="Appearance"
        title="Appearance"
      >
        <Palette className="size-5" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-[110] outline-none">
          <Popover.Popup className="max-h-[var(--available-height)] w-[min(21rem,calc(100vw-1.5rem))] origin-[var(--transform-origin)] overflow-y-auto overscroll-contain rounded-3xl border border-border bg-popover p-4 text-popover-foreground shadow-2xl outline-none transition-[transform,opacity] duration-200 ease-[var(--ease-out-expo)] data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <Popover.Title className="sr-only">Appearance</Popover.Title>
            <div role="radiogroup" aria-label="Theme">
              <GroupTitle note="Opens with a tap">Pokédex</GroupTitle>
              <div className="mt-2.5 grid grid-cols-4 gap-2">
                {THEMES.map((option) => (
                  <ThemeOption
                    key={option.id}
                    theme={option}
                    active={mounted && theme === option.id}
                    onSelect={() => {
                      setOpen(false);
                      switchTheme(option.id);
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-[1fr_6.5rem] gap-3">
              <div>
                <GroupTitle>Sprites</GroupTitle>
                <Segmented
                  label="Sprite style"
                  options={ARTWORK_OPTIONS}
                  value={mounted ? mode : "official"}
                  onChange={setMode}
                  className="mt-2.5"
                />
              </div>
              <div>
                <GroupTitle>Sound</GroupTitle>
                <Segmented
                  label="Opening sound"
                  options={SOUND_OPTIONS}
                  value={sound}
                  onChange={setSound}
                  className="mt-2.5"
                />
              </div>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
