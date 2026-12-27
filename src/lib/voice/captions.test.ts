import { describe, expect, it } from "vitest";
import { timeWords } from "@/lib/voice/captions";

describe("timeWords", () => {
  it("keeps every word, in order, between the start and the end", () => {
    const text = "Pikachu, o Pokémon rato. As bochechas vermelhas funcionam como pilhas.";
    const words = timeWords(text);
    expect(words.map(({ word }) => word).join(" ")).toBe(text);
    expect(words[0].at).toBe(0);
    expect(words.every(({ at }, index) => index === 0 || at > words[index - 1].at)).toBe(true);
    expect(words.at(-1)!.at).toBeLessThan(1);
  });

  it("waits longer after a full stop than between words", () => {
    const [first, second] = timeWords("Um. Um um");
    const plain = timeWords("Ums Um um");
    expect(second.at - first.at).toBeGreaterThan(plain[1].at - plain[0].at);
  });
});
