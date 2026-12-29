import { DEFAULT_LANGUAGE, LANGUAGE_KEY, LANGUAGES } from "@/lib/i18n/language";
import { countRecentNews, ENTRY_NEWS, NEWS_DAYS } from "@/lib/news";
import { DEFAULT_THEME, THEMES } from "@/lib/theme";

/** Length of a Pokédex opening; same as --film in app/styles/dex.css. */
const OPENING_MS = 1500;

/** The Android app (android/) adds this to the user agent of its web view. */
export const APP_AGENT = "PokedexUltraApp/";

/** Where "Sounds" is saved (hooks/use-sound.ts). */
export const SOUND_KEY = "sound";

type LaunchApi = {
  /** Closes the current Pokédex over the app. A tap opens it again. */
  close: () => void;
  /** Closes a Pokédex over the app, calls `onClosed` while it hides the screen, and opens it. */
  preview: (dex: string, onClosed: () => void) => void;
};

declare global {
  interface Window {
    /** Set by the script below, before the app starts. */
    pokedexLaunch: LaunchApi;
    /** Only in the Android app (MainActivity.java). */
    PokedexUltraApp?: {
      setDarkButtons: (dark: boolean) => void;
      /** Asks where to save, then sends a "filesaved" event. Missing in version 1.0. */
      saveFile?: (name: string, text: string) => void;
    };
  }
}

type BootOptions = {
  themes: Record<string, { scheme: string; darkButtons: boolean }>;
  fallback: string;
  openingMs: number;
  appAgent: string;
  soundKey: string;
  languageKey: string;
  /** `lang` attribute of each language other than the one pages are built in. */
  translations: Record<string, string>;
  news: { key: string; items: { id: string; date: string }[]; days: number };
};

/**
 * Runs in <head>, before anything is drawn: applies the saved theme and language,
 * shows the news not seen yet and, in the installed app, the closed Pokédex. It
 * answers to a tap even if the rest of the app is still loading.
 *
 * It reaches the page as text, so it can't use anything outside its own body.
 */
function boot(options: BootOptions, countRecent: typeof countRecentNews) {
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const openingMs = reduced ? 260 : options.openingMs;
  const closingMs = reduced ? 260 : options.openingMs * 0.6;

  let theme = options.fallback;
  let started = false;
  let muted = false;
  let translation: string | undefined;
  let seen: string[] = [];
  let hasNews = false;
  try {
    const saved = localStorage.getItem("theme");
    if (saved && saved in options.themes) theme = saved;
    // A theme that no longer exists: next-themes would still apply it.
    else localStorage.removeItem("theme");
    translation = options.translations[localStorage.getItem(options.languageKey) ?? ""];
    started = sessionStorage.getItem("launched") !== null;
    sessionStorage.setItem("launched", "1");
    seen = (localStorage.getItem(options.news.key) ?? "").split(" ");
    hasNews = options.news.items.some(({ id }) => !seen.includes(id));
  } catch {
    // Storage is blocked: default theme, the opening plays on every load, and no
    // news, which would come back every time.
  }

  root.dataset.theme = theme;
  const scheme = document.createElement("meta");
  scheme.name = "color-scheme";
  scheme.content = `only ${options.themes[theme].scheme}`;
  document.head.prepend(scheme);
  window.PokedexUltraApp?.setDarkButtons(options.themes[theme].darkButtons);

  if (translation) {
    root.lang = translation;
    // Hides the English markup until the app translates it (components/layout/language-sync.tsx).
    root.dataset.translating = "";
  }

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

  // Enter and Space open it too.
  const focus = () =>
    document.querySelector<HTMLElement>(".dex")?.focus({ preventScroll: true });

  let leftNewsAt = -Infinity;
  let backGesture: { onclose: (() => void) | null; destroy: () => void } | undefined;

  const showNews = () => {
    const { items, days } = options.news;
    const count = countRecent(
      items.map(({ date }) => date),
      new Date(),
      days,
    );
    const style = document.createElement("style");
    style.textContent = `.news li:nth-child(n+${count + 1}){display:none}`;
    document.head.append(style);
    root.dataset.news = "open";
    // Browsers on Android: going back leaves the news, not the site.
    const { CloseWatcher } = window as Window & {
      CloseWatcher?: new () => NonNullable<typeof backGesture>;
    };
    if (!CloseWatcher) return;
    backGesture = new CloseWatcher();
    backGesture.onclose = leaveNews;
  };

  const leaveNews = () => {
    if (root.dataset.news !== "open") return;
    leftNewsAt = performance.now();
    root.dataset.news = "leaving";
    document.querySelector(".news")?.removeAttribute("role");
    backGesture?.destroy();
    try {
      const ids = options.news.items.map(({ id }) => id);
      localStorage.setItem(options.news.key, [...new Set([...seen, ...ids])].join(" ").trim());
    } catch {
      // It will show again.
    }
    focus();
    setTimeout(() => delete root.dataset.news, 300);
  };

  // The tap that leaves the news opens nothing else: neither does a second one right
  // after it, even if a busy page only gets to it later.
  window.addEventListener(
    "click",
    (event) => {
      if (event.timeStamp - leftNewsAt > 400) return;
      event.stopPropagation();
      event.preventDefault();
    },
    true,
  );

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest(".news")) leaveNews();
    else if (event.target.closest(".dex")) open();
  });

  // The app behind the news doesn't hear the keys; the list still scrolls with them.
  window.addEventListener(
    "keydown",
    (event) => {
      if (!root.dataset.news) return;
      event.stopPropagation();
      if (event.key !== "Escape" && event.key !== "Enter") return;
      event.preventDefault();
      leaveNews();
    },
    true,
  );

  const close = (dex: string, onClosed: () => void) => {
    if (root.dataset.launch) return;
    showClosed(dex);
    root.dataset.launch = "closing";
    setTimeout(() => {
      root.dataset.launch = "closed";
      onClosed();
    }, closingMs);
  };

  window.pokedexLaunch = {
    close: () => close(root.dataset.theme ?? theme, focus),
    preview: (dex, onClosed) =>
      close(dex, () => {
        onClosed();
        setTimeout(open, reduced ? 200 : 650);
      }),
  };

  const installed =
    matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    navigator.userAgent.includes(options.appAgent);
  if (hasNews) showNews();
  // After the news it always comes, even if the page was loaded again before the tap.
  if (installed && (hasNews || !started)) showClosed(theme);

  document.addEventListener("DOMContentLoaded", () => {
    const news = root.dataset.news === "open" && document.querySelector(".news");
    if (!news) return focus();
    // Only while it shows: the back button of the Android app looks for any dialog.
    news.setAttribute("role", "dialog");
    news.querySelector<HTMLElement>(".news-list")?.focus({ preventScroll: true });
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
  languageKey: LANGUAGE_KEY,
  translations: Object.fromEntries(
    Object.entries(LANGUAGES)
      .filter(([language]) => language !== DEFAULT_LANGUAGE)
      .map(([language, { tag }]) => [language, tag]),
  ),
  news: {
    key: "news-seen",
    items: ENTRY_NEWS.map(({ id, date }) => ({ id, date })),
    days: NEWS_DAYS,
  },
};

export const LAUNCH_SCRIPT = `(${boot})(${JSON.stringify(BOOT_OPTIONS)},${countRecentNews})`;
