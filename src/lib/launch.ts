import { DEFAULT_THEME, THEMES } from "@/lib/theme";

/** Length of a Pokédex opening; same as --film in app/styles/dex.css. */
const OPENING_MS = 1500;

/** The Android app (android/) adds this to the user agent of its web view. */
export const APP_AGENT = "PokedexUltraApp/";

/** Where "Sounds" is saved (hooks/use-sound.ts). */
export const SOUND_KEY = "sound";

type LaunchApi = {
  /** Closes a Pokédex over the app, calls `onClosed` while it hides the screen, and opens it. */
  preview: (dex: string, onClosed: () => void) => void;
};

declare global {
  interface Window {
    /** Set by the script below, before the app starts. */
    pokedexLaunch: LaunchApi;
    /** Only in the Android app (MainActivity.java). */
    PokedexUltraApp?: { setDarkButtons: (dark: boolean) => void };
  }
}

type BootOptions = {
  themes: Record<string, { scheme: string; darkButtons: boolean }>;
  fallback: string;
  openingMs: number;
  appAgent: string;
  soundKey: string;
};

/**
 * Runs in <head>, before anything is drawn: applies the saved theme and, in the
 * installed app, shows the closed Pokédex. It answers to a tap even if the rest
 * of the app is still loading.
 *
 * It reaches the page as text, so it can't use anything outside its own body.
 */
function boot(options: BootOptions) {
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const openingMs = reduced ? 260 : options.openingMs;
  const closingMs = reduced ? 260 : options.openingMs * 0.6;

  let theme = options.fallback;
  let started = false;
  let muted = false;
  try {
    const saved = localStorage.getItem("theme");
    if (saved && saved in options.themes) theme = saved;
    // A theme that no longer exists: next-themes would still apply it.
    else localStorage.removeItem("theme");
    started = sessionStorage.getItem("launched") !== null;
    sessionStorage.setItem("launched", "1");
  } catch {
    // Storage is blocked: default theme, and the opening plays on every load.
  }

  root.dataset.theme = theme;
  const scheme = document.createElement("meta");
  scheme.name = "color-scheme";
  scheme.content = `only ${options.themes[theme].scheme}`;
  document.head.prepend(scheme);
  window.PokedexUltraApp?.setDarkButtons(options.themes[theme].darkButtons);

  let sound: HTMLAudioElement | null = null;

  const showClosed = (dex: string) => {
    try {
      muted = localStorage.getItem(options.soundKey) === "off";
    } catch {
      muted = false;
    }
    sound = muted ? null : new Audio(`/sounds/${dex}.mp3`);
    if (sound) sound.preload = "auto";
    root.dataset.dex = dex;
    root.dataset.launch = "closed";
  };

  const open = () => {
    if (root.dataset.launch !== "closed") return;
    root.dataset.launch = "opening";
    sound?.play().catch(() => {});
    navigator.vibrate?.([14, 90, 14, 260, 28]);
    setTimeout(() => {
      delete root.dataset.launch;
      delete root.dataset.dex;
    }, openingMs);
  };

  document.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest(".dex")) open();
  });

  window.pokedexLaunch = {
    preview(dex, onClosed) {
      showClosed(dex);
      root.dataset.launch = "closing";
      setTimeout(() => {
        root.dataset.launch = "closed";
        onClosed();
        setTimeout(open, reduced ? 200 : 650);
      }, closingMs);
    },
  };

  const installed =
    matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    navigator.userAgent.includes(options.appAgent);
  if (!installed || started) return;

  showClosed(theme);
  // Enter and Space open it too.
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelector<HTMLElement>(".dex")?.focus({ preventScroll: true });
  });
}

const BOOT_OPTIONS: BootOptions = {
  themes: Object.fromEntries(
    THEMES.map(({ id, scheme, darkButtons }) => [id, { scheme, darkButtons }]),
  ),
  fallback: DEFAULT_THEME,
  openingMs: OPENING_MS,
  appAgent: APP_AGENT,
  soundKey: SOUND_KEY,
};

export const LAUNCH_SCRIPT = `(${boot})(${JSON.stringify(BOOT_OPTIONS)})`;
