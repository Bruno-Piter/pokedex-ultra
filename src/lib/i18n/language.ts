export type Language = "en" | "pt" | "ja";

export const DEFAULT_LANGUAGE: Language = "en";

/** Where the choice is saved. The script in lib/launch.ts reads the same key. */
export const LANGUAGE_KEY = "language";

/** `tag` goes on <html lang>; `locale` formats numbers and dates. */
export const LANGUAGES: Record<Language, { label: string; tag: string; locale: string }> = {
  en: { label: "English", tag: "en", locale: "en-US" },
  pt: { label: "Português", tag: "pt-BR", locale: "pt-BR" },
  ja: { label: "日本語", tag: "ja", locale: "ja-JP" },
};

export type Localized<T> = Record<Language, T>;

/** The same shape with any text in it, not only the English one. */
type Texts<T> = T extends string
  ? string
  : T extends (...args: infer Args) => infer Result
    ? (...args: Args) => Result extends string ? string : Result
    : { [Key in keyof T]: Texts<T[Key]> };

/**
 * Texts of a component in every language, kept beside the component that shows
 * them. English sets the shape; TypeScript rejects a translation that doesn't match it.
 */
export function defineText<T>(
  text: { en: T } & Record<Exclude<Language, "en">, NoInfer<Texts<T>>>,
): Localized<Texts<T>> {
  return text as Localized<Texts<T>>;
}
