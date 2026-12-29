import { describe, expect, it } from "vitest";
import { describeEffects, stageMultiplier } from "./move-effects";

const texts = (...args: Parameters<typeof describeEffects>) => describeEffects(...args).map(({ text }) => text);

describe("stageMultiplier", () => {
  it("moves stats in halves and accuracy in thirds", () => {
    expect(stageMultiplier("atk", 2)).toBe(2);
    expect(stageMultiplier("spe", -1)).toBeCloseTo(0.667, 3);
    expect(stageMultiplier("accuracy", 1)).toBeCloseTo(1.333, 3);
  });
});

describe("describeEffects", () => {
  it("joins the stats that change by the same amount", () => {
    const closeCombat = { boosts: [{ who: "user" as const, stats: { def: -1, spd: -1 } }] };
    expect(describeEffects(closeCombat, "en")).toEqual([
      { text: "Defense and Special Defense −1 · 0.67×", tone: "down" },
    ]);
    expect(texts(closeCombat, "pt")).toEqual(["Defesa e Defesa Especial −1 · 0,67×"]);
  });

  it("puts the chance and the target first", () => {
    expect(texts({ status: [{ id: "brn", chance: 10 }] }, "pt")).toEqual(["10% de chance: Queimadura"]);
    expect(texts({ boosts: [{ who: "target", stats: { spe: -1 } }] }, "en")).toEqual(["Target: Speed −1 · 0.67×"]);
  });

  it("shortens a change in all five stats", () => {
    const stats = { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 };
    expect(texts({ boosts: [{ who: "user", chance: 10, stats }] }, "en")).toEqual(["10% chance: Every stat +1 · 1.5×"]);
  });

  it("covers everything else a move can do", () => {
    expect(texts({ hits: [2, 5], crit: "high", recoil: 33, switch: "user" }, "en")).toEqual([
      "Hits 2 to 5 times",
      "Crits easily",
      "Recoil of 33% of the damage",
      "User switches out",
    ]);
  });
});
