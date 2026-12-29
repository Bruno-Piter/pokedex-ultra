import type { Language } from "@/lib/i18n/language";

/** A comma or a full stop takes about as long as this many letters. */
const PAUSES: Record<string, number> = {
  ",": 3, ":": 4, ".": 8, "!": 8, "?": 8,
  "、": 2, "。": 4, "！": 4, "？": 4,
};

/** Kanji usually stand for two sounds and kana for one. */
const KANJI = /[\u4e00-\u9fff々]/;

const length = (word: string, language: Language) =>
  language === "ja"
    ? [...word].reduce((total, char) => total + (KANJI.test(char) ? 1.8 : 1), 0)
    : word.length;

/** Japanese has no spaces: the browser knows its words, and punctuation stays with the one before. */
function splitJapanese(text: string): string[] {
  const parts =
    typeof Intl.Segmenter === "function"
      ? [...new Intl.Segmenter("ja", { granularity: "word" }).segment(text)].map(({ segment }) => segment)
      : [...text];
  const words: string[] = [];
  for (const part of parts) {
    if (PAUSES[part] !== undefined && words.length > 0) words[words.length - 1] += part;
    else words.push(part);
  }
  return words;
}

/**
 * The words of an entry, each with the space after it, and when each one is
 * said, from 0 (start) to 1 (end), judging by its length.
 */
export function timeWords(text: string, language: Language): { word: string; at: number }[] {
  let spent = 0;
  const words = (language === "ja" ? splitJapanese(text) : text.split(/(?<= )/)).map((word) => {
    const at = spent;
    spent += length(word, language) + (PAUSES[word.trimEnd().at(-1) ?? ""] ?? 0);
    return { word, at };
  });
  // The recording ends with the last word, without the pause after it.
  const total = Math.max(1, spent - (PAUSES[text.at(-1) ?? ""] ?? 0));
  return words.map(({ word, at }) => ({ word, at: at / total }));
}
