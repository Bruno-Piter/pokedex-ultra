import { describe, expect, it } from "vitest";
import { calcChampionsStat, getNature } from "./stats";

describe("calcChampionsStat", () => {
  it("adds 75 to HP and 20 to the other stats", () => {
    expect(calcChampionsStat("hp", 100)).toBe(175);
    expect(calcChampionsStat("hp", 100, 32)).toBe(207);
    expect(calcChampionsStat("attack", 125)).toBe(145);
    expect(calcChampionsStat("speed", 85, 32)).toBe(137);
  });

  it("applies natures last and rounds down", () => {
    expect(calcChampionsStat("attack", 125, 32, "up")).toBe(194); // 177 × 1.1 = 194.7
    expect(calcChampionsStat("speed", 85, 0, "down")).toBe(94); // 105 × 0.9 = 94.5
    // 1.1 × 110 is 121.00000000000001 in floating point.
    expect(calcChampionsStat("attack", 90, 0, "up")).toBe(121);
  });

  it("keeps Shedinja at 1 HP", () => {
    expect(calcChampionsStat("hp", 1, 32)).toBe(1);
  });
});

describe("getNature", () => {
  it("knows what each nature changes", () => {
    expect(getNature("jolly")).toEqual({ name: "Jolly", up: "speed", down: "special-attack" });
    expect(getNature("serious")).toEqual({ name: "Serious", up: null, down: null });
  });
});
