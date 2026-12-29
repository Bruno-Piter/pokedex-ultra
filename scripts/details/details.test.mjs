import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { composeDetails } from "./compose.mjs";
import { readEffects } from "./effects.mjs";
import { itemNote } from "./items.mjs";
import { findMissing, putNames, splitSentences, translateText } from "./sentences.mjs";

const readJson = async (file) => JSON.parse(await readFile(new URL(`../../data/${file}`, import.meta.url), "utf8"));

describe("sentences", () => {
  it("split at full stops, not at decimals", () => {
    expect(splitSentences("Power is multiplied by 1.3 in Rain. Hits twice.")).toEqual([
      "Power is multiplied by 1.3 in Rain.",
      "Hits twice.",
    ]);
  });

  it("are translated all or none", () => {
    const sentences = { "Hits twice.": "Acerta duas vezes.", "Uses {A}.": "{A}を使う。" };
    expect(translateText("Hits twice.", sentences)).toBe("Acerta duas vezes.");
    expect(translateText("Hits twice. Never misses.", sentences)).toBeNull();
    expect(findMissing(["Hits twice. Never misses."], sentences)).toEqual(["Never misses."]);
  });

  it("get the official names", () => {
    expect(putNames("{Big Root}を持つ。", { "Big Root": "おおきなねっこ" })).toBe("おおきなねっこを持つ。");
    expect(() => putNames("{Nothing}", {})).toThrow("Nothing");
  });
});

describe("readEffects", () => {
  it("reads stat changes and who gets them", () => {
    expect(readEffects({ target: "self", boosts: { atk: 2 } })).toEqual({
      boosts: [{ who: "user", stats: { atk: 2 } }],
    });
    expect(readEffects({ target: "normal", self: { boosts: { def: -1, spd: -1 } } })).toEqual({
      boosts: [{ who: "user", stats: { def: -1, spd: -1 } }],
    });
    expect(readEffects({ target: "adjacentAlly", boosts: { atk: 1 } }).boosts[0].who).toBe("ally");
  });

  it("reads conditions with their chance", () => {
    const secondary = { chance: 10, status: "brn" };
    expect(readEffects({ target: "normal", secondary })).toEqual({ status: [{ id: "brn", chance: 10 }] });
    expect(readEffects({ target: "normal", secondary: { chance: 100, volatileStatus: "flinch" } })).toEqual({
      status: [{ id: "flinch" }],
    });
  });

  it("reads recoil, healing, hits and switches as percentages and counts", () => {
    expect(readEffects({ target: "normal", recoil: [33, 100], multihit: [2, 5] })).toEqual({ recoil: 33, hits: [2, 5] });
    expect(readEffects({ target: "self", heal: [1, 2] })).toEqual({ heal: 50 });
    expect(readEffects({ target: "normal", drain: [3, 4], selfSwitch: true })).toEqual({ drain: 75, switch: "user" });
  });

  it("says nothing about plain attacks", () => {
    expect(readEffects({ target: "normal" })).toBeNull();
  });
});

describe("the texts in the repository", () => {
  it("are all translated, and use names that exist", async () => {
    const texts = await readJson("details/en.json");
    const facts = await readJson("details/moves.json");
    const names = await readJson("i18n/ja-names.json");
    const { items } = await readJson("champions/dex.json");
    const all = [texts.moves, texts.abilities, texts.champions.moves, texts.champions.abilities].flatMap(Object.values);
    for (const language of ["pt", "ja"]) {
      const sentences = await readJson(`details/${language}.json`);
      expect(findMissing(all, sentences), language).toEqual([]);
      const details = composeDetails(language, { texts, facts, sentences, names: language === "ja" ? names : undefined, items });
      expect(JSON.stringify(details)).not.toMatch(/[{][^"}]+[}]/);
      expect(details.fields.electricsurge).toContain(language === "pt" ? "1,3" : "1.3");
      expect(details.fields.electricsurge).not.toContain("Fails");
      // The chips already say that Ember may burn; Fake Out has more to it.
      expect(details.moves.ember).toBeUndefined();
      expect(details.moves.fakeout).toBeTruthy();
    }
  });

  it("have a note for every item of Champions, in the three languages", async () => {
    const { items } = await readJson("champions/dex.json");
    for (const [id, item] of Object.entries(items)) {
      const note = itemNote(id, item);
      expect(note && [note.en, note.pt, note.ja].every(Boolean), id).toBeTruthy();
    }
  });
});
