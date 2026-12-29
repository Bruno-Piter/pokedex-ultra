import { describe, expect, it } from "vitest";
import { getFormat } from "./format";

const en = getFormat("en");
const pt = getFormat("pt");
const ja = getFormat("ja");

describe("getFormat", () => {
  it("shows one decimal only where it matters", () => {
    expect(en.share(0.574)).toBe("57%");
    expect(en.share(0.0634)).toBe("6.3%");
    expect(en.share(0.04)).toBe("4%");
    expect(en.share(0.0004)).toBe("<0.1%");
    expect(en.winRate(0.5)).toBe("50.0%");
    expect(en.winRate(null)).toBe("—");
  });

  it("writes ordinals", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 112].map(en.placing)).toEqual([
      "1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "112th",
    ]);
    expect(pt.placing(21)).toBe("21º");
    expect(ja.placing(21)).toBe("21位");
  });

  it("writes numbers and dates the Brazilian way in Portuguese", () => {
    expect(pt.share(0.0634)).toBe("6,3%");
    expect(pt.share(0.0004)).toBe("<0,1%");
    expect(pt.winRate(0.5123)).toBe("51,2%");
    expect(pt.number(12345)).toBe("12.345");
    expect(pt.date("2026-12-02")).toBe("2 de dez.");
    expect(en.date("2026-12-02", true)).toBe("Dec 2, 2026");
    expect(ja.date("2026-12-02", true)).toBe("2026年12月2日");
  });
});
