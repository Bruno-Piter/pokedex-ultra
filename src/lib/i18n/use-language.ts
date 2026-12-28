"use client";

import { useLayoutEffect } from "react";
import { getFormat, type Format } from "@/lib/i18n/format";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_KEY,
  LANGUAGES,
  type Language,
  type Localized,
} from "@/lib/i18n/language";
import { createStoredChoice } from "@/lib/stored-choice";

/**
 * Language of the interface. Pages are built in English and switch in the
 * browser, so the choice needs no extra addresses and works offline.
 */
export const useLanguage = createStoredChoice<Language>(
  LANGUAGE_KEY,
  Object.keys(LANGUAGES) as Language[],
  DEFAULT_LANGUAGE,
);

/** The current language's version of a table made with `defineText`. */
export function useText<T>(text: Localized<T>): T {
  const [language] = useLanguage();
  return text[language];
}

export function useFormat(): Format {
  const [language] = useLanguage();
  return getFormat(language);
}

/**
 * Puts the translated title on the browser tab; the page itself only knows the
 * English one, and Next may write it again after this runs. An empty title
 * leaves only the app's name, and undefined changes nothing.
 */
export function usePageTitle(title: string | undefined) {
  // A layout effect lets go of the title before the next page writes its own.
  useLayoutEffect(() => {
    if (title === undefined) return;
    const wanted = title ? `${title} · Pokédex Ultra` : "Pokédex Ultra";
    const apply = () => {
      if (document.title !== wanted) document.title = wanted;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [title]);
}
