"use client";

import { Popover } from "@base-ui/react/popover";
import { Check, ChevronRight, Settings, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useState, type ReactNode } from "react";
import { DexIcon } from "@/components/brand/dex-icon";
import { NEWS_TITLE, NewsList } from "@/components/launch/news-list";
import { Segmented, type SegmentedOption } from "@/components/ui/segmented";
import { Sheet } from "@/components/ui/sheet";
import { BackupSettings } from "@/features/backup/backup-settings";
import { useCloseOnBack } from "@/hooks/use-close-on-back";
import { useMounted } from "@/hooks/use-mounted";
import { useSound, type SoundMode } from "@/hooks/use-sound";
import { useThemeSwitch } from "@/hooks/use-theme-switch";
import { defineText, LANGUAGES, type Language } from "@/lib/i18n/language";
import { useLanguage, useText } from "@/lib/i18n/use-language";
import { NEWS } from "@/lib/news";
import { THEMES, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useArtworkMode, type ArtworkMode } from "@/providers/artwork-provider";

const TEXT = defineText({
  en: {
    title: "Settings",
    theme: "Theme",
    themeNote: "Opens with a tap",
    language: "Language",
    sprites: "Sprites",
    spriteStyle: "Sprite style",
    artwork: "Artwork",
    pixelArt: "Pixel art",
    sound: "Sound",
    openingSound: "Opening sound",
    soundOn: "Opening sound on",
    soundOff: "Opening sound off",
    backup: "Backup",
    backupNote: "Favorites and teams",
  },
  pt: {
    title: "Configurações",
    theme: "Tema",
    themeNote: "Abre com um toque",
    language: "Idioma",
    sprites: "Imagens",
    spriteStyle: "Estilo das imagens",
    artwork: "Arte oficial",
    pixelArt: "Pixel art",
    sound: "Som",
    openingSound: "Som de abertura",
    soundOn: "Som de abertura ligado",
    soundOff: "Som de abertura desligado",
    backup: "Backup",
    backupNote: "Favoritos e times",
  },
  ja: {
    title: "設定",
    theme: "テーマ",
    themeNote: "タップで開きます",
    language: "言語",
    sprites: "画像",
    spriteStyle: "画像の種類",
    artwork: "イラスト",
    pixelArt: "ドット絵",
    sound: "音",
    openingSound: "起動音",
    soundOn: "起動音オン",
    soundOff: "起動音オフ",
    backup: "バックアップ",
    backupNote: "お気に入りとチーム",
  },
});

/** Each language is written in itself, so it can be found from any other. */
const LANGUAGE_OPTIONS = Object.entries(LANGUAGES).map(([value, { label, tag }]) => ({
  value: value as Language,
  label: <span lang={tag}>{label}</span>,
}));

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

export function SettingsMenu() {
  const t = useText(TEXT);
  const newsTitle = useText(NEWS_TITLE);
  const [open, setOpen] = useState(false);
  const [showsNews, setShowsNews] = useState(false);
  const mounted = useMounted();
  const { theme, switchTheme } = useThemeSwitch();
  const { mode, setMode } = useArtworkMode();
  const [sound, setSound] = useSound();
  const [language, setLanguage] = useLanguage();

  const artworkOptions: SegmentedOption<ArtworkMode>[] = [
    { value: "official", label: t.artwork },
    { value: "pixel", label: t.pixelArt },
  ];
  const soundOptions: SegmentedOption<SoundMode>[] = [
    { value: "on", label: <Volume2 className="size-4" />, ariaLabel: t.soundOn },
    { value: "off", label: <VolumeX className="size-4" />, ariaLabel: t.soundOff },
  ];

  useCloseOnBack(open, () => setOpen(false));

  return (
    <>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          className="flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring data-[popup-open]:bg-muted data-[popup-open]:text-foreground"
          aria-label={t.title}
          title={t.title}
        >
          <Settings className="size-5" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner sideOffset={8} align="end" className="z-[110] outline-none">
            <Popover.Popup className="max-h-[var(--available-height)] w-[min(21rem,calc(100vw-1.5rem))] origin-[var(--transform-origin)] overflow-y-auto overscroll-contain rounded-3xl border border-border bg-popover p-4 text-popover-foreground shadow-2xl outline-none transition-[transform,opacity] duration-200 ease-[var(--ease-out-expo)] data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
              <Popover.Title className="sr-only">{t.title}</Popover.Title>
              <div role="radiogroup" aria-label={t.theme}>
                <GroupTitle note={t.themeNote}>Pokédex</GroupTitle>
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

              <div className="mt-4">
                <GroupTitle>{t.language}</GroupTitle>
                <Segmented
                  label={t.language}
                  options={LANGUAGE_OPTIONS}
                  value={language}
                  onChange={setLanguage}
                  className="mt-2.5"
                />
              </div>

              <div className="mt-4 grid grid-cols-[1fr_6.5rem] gap-3">
                <div>
                  <GroupTitle>{t.sprites}</GroupTitle>
                  <Segmented
                    label={t.spriteStyle}
                    options={artworkOptions}
                    value={mounted ? mode : "official"}
                    onChange={setMode}
                    className="mt-2.5"
                  />
                </div>
                <div>
                  <GroupTitle>{t.sound}</GroupTitle>
                  <Segmented
                    label={t.openingSound}
                    options={soundOptions}
                    value={sound}
                    onChange={setSound}
                    className="mt-2.5"
                  />
                </div>
              </div>

              <div className="mt-4">
                <GroupTitle note={t.backupNote}>{t.backup}</GroupTitle>
                <div className="mt-2.5">
                  <BackupSettings />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setShowsNews(true);
                }}
                className="mt-4 flex h-11 w-full items-center gap-2.5 rounded-xl bg-accent px-3.5 font-heading text-sm font-bold text-accent-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-[0.98]"
              >
                <Sparkles className="size-4" />
                {newsTitle}
                <ChevronRight className="ml-auto size-4" />
              </button>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      <Sheet open={showsNews} onOpenChange={setShowsNews} title={newsTitle}>
        <NewsList items={NEWS} />
      </Sheet>
    </>
  );
}
