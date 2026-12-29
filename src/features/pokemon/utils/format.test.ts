import { describe, expect, it } from "vitest";
import {
  formatDexNumber,
  formatGenderRate,
  formatHeight,
  formatWeight,
  getCatchChance,
  getFemaleRatio,
  getGenerationLabel,
  getTypeLabelColors,
  titleCase,
} from "./format";

describe("formatDexNumber", () => {
  it("pads to 3 digits", () => {
    expect(formatDexNumber(6)).toBe("#006");
    expect(formatDexNumber(25)).toBe("#025");
    expect(formatDexNumber(1000)).toBe("#1000");
  });
});

describe("getGenerationLabel", () => {
  it("numbers generations the way each language does", () => {
    expect(getGenerationLabel(4, "en")).toBe("Generation IV");
    expect(getGenerationLabel(4, "pt", true)).toBe("Ger. IV");
    expect(getGenerationLabel(4, "ja")).toBe("第4世代");
  });
});

describe("titleCase", () => {
  it("turns slugs into words", () => {
    expect(titleCase("thunder-stone")).toBe("Thunder Stone");
    expect(titleCase("lets-go")).toBe("Lets Go");
  });
});

describe("units", () => {
  it("formats height and weight from decimetres/hectograms", () => {
    expect(formatHeight(17, "en")).toBe("1.7 m");
    expect(formatWeight(905, "en")).toBe("90.5 kg");
    expect(formatWeight(905, "pt")).toBe("90,5 kg");
  });
});

describe("gender", () => {
  it("handles genderless and ratios", () => {
    expect(getFemaleRatio(-1)).toBeNull();
    expect(formatGenderRate(-1, "en")).toBe("Genderless");
    expect(getFemaleRatio(1)).toBe(12.5);
    expect(formatGenderRate(4, "en")).toBe("50% ♂ · 50% ♀");
    expect(formatGenderRate(1, "pt")).toBe("87,5% ♂ · 12,5% ♀");
  });
});

describe("getCatchChance", () => {
  it("is capped at 100%", () => {
    expect(getCatchChance(255)).toBeCloseTo(33.3, 1);
    expect(getCatchChance(3)).toBeCloseTo(0.39, 2);
  });
});

describe("getTypeLabelColors", () => {
  it("uses dark text on light type colors", () => {
    expect(getTypeLabelColors("electric").color).toBe("#1a1a1a");
    expect(getTypeLabelColors("dragon").color).toBe("#ffffff");
  });
});
