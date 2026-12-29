import type { ReactNode } from "react";
import { LANGUAGES, type Language, type Localized } from "@/lib/i18n/language";

/**
 * A text in every language, for what is drawn before JavaScript: until then only
 * CSS can choose one, by <html lang> (.by-lang, in styles/dex.css).
 */
export function EveryLanguage({ text }: { text: Localized<ReactNode> }) {
  return Object.entries(LANGUAGES).map(([language, { tag }]) => (
    <span key={language} lang={tag} className="by-lang">
      {text[language as Language]}
    </span>
  ));
}
