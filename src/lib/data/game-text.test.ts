/** Checks the Portuguese descriptions that ship with the app. */
import { describe, expect, it } from "vitest";
import dex from "../../../data/champions/dex.json";
import translations from "../../../data/i18n/pt.json";

const pairs = Object.entries(translations);

describe("Portuguese descriptions", () => {
  it("cover every move, item and ability of Champions", () => {
    const entries = [dex.moves, dex.items, dex.abilities].flatMap((table) =>
      Object.values(table as Record<string, { name: string; description: string }>),
    );
    const missing = entries.filter(
      ({ description }) => description && !(description in translations),
    );
    expect(missing.map(({ name, description }) => `${name}: ${description}`)).toEqual([]);
  });

  it("keep the placeholders the app fills in", () => {
    const count = (text: string) => text.split("$effect_chance").length;
    expect(pairs.filter(([en, pt]) => count(en) !== count(pt))).toEqual([]);
  });

  it("have no empty text", () => {
    expect(pairs.filter(([, pt]) => !pt.trim())).toEqual([]);
  });
});
