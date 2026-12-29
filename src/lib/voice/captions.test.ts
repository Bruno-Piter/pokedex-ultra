import { describe, expect, it } from "vitest";
import { timeWords } from "@/lib/voice/captions";

const TEXTS = {
  en: "Pikachu, the Mouse Pokémon. When a fruit is too hard, it roasts it with a little shock.",
  pt: "Pikachu, o Pokémon rato. As bochechas vermelhas funcionam como pilhas.",
  ja: "ピカチュウ、ねずみポケモン。かたすぎる木の実は、軽い電気で焼いて、あたたかいうちに食べる。",
} as const;

describe("timeWords", () => {
  it.each(["en", "pt", "ja"] as const)(
    "keeps every word of a text in %s, in order, between the start and the end",
    (language) => {
      const words = timeWords(TEXTS[language], language);
      expect(words.length).toBeGreaterThan(8);
      expect(words.map(({ word }) => word).join("")).toBe(TEXTS[language]);
      expect(words[0].at).toBe(0);
      expect(words.every(({ at }, index) => index === 0 || at > words[index - 1].at)).toBe(true);
      expect(words.at(-1)!.at).toBeLessThan(1);
    },
  );

  it("waits longer after a full stop than between words", () => {
    const [first, second] = timeWords("Um. Um um", "pt");
    const plain = timeWords("Ums Um um", "pt");
    expect(second.at - first.at).toBeGreaterThan(plain[1].at - plain[0].at);
  });

  it("never starts a Japanese word with punctuation", () => {
    expect(timeWords(TEXTS.ja, "ja").filter(({ word }) => /^[、。]/.test(word))).toEqual([]);
  });
});
