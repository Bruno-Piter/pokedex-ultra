"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { gameTextQuery, voiceQuery } from "@/features/pokemon/api/queries";
import { DEFAULT_LANGUAGE, LANGUAGES } from "@/lib/i18n/language";
import { useLanguage } from "@/lib/i18n/use-language";

/**
 * Tells the browser which language the page is in, and uncovers the page that
 * the script in lib/launch.ts hid until its English markup was translated.
 */
export function LanguageSync() {
  const [language] = useLanguage();

  useEffect(() => {
    const root = document.documentElement;
    // The first render repeats the page's English; the saved language comes right after it.
    if (root.dataset.translating !== undefined && language === DEFAULT_LANGUAGE) return;
    root.lang = LANGUAGES[language].tag;
    delete root.dataset.translating;
  }, [language]);

  // Before any description or entry shows up in English, and in time for offline use.
  const queryClient = useQueryClient();
  useEffect(() => {
    if (language === "en") return;
    void queryClient.prefetchQuery(gameTextQuery(language));
    void queryClient.prefetchQuery(voiceQuery(language));
  }, [language, queryClient]);

  return null;
}
