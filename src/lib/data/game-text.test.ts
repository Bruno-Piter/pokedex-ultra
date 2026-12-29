/** Checks the descriptions and names in other languages that ship with the app. */
import { describe, expect, it } from "vitest";
import dex from "../../../data/champions/dex.json";
import names from "../../../data/i18n/ja-names.json";
import ja from "../../../data/i18n/ja.json";
import pt from "../../../data/i18n/pt.json";

type Entries = Record<string, { name: string; description?: string }>;
const TABLES = {
  pokemon: dex.species as Entries,
  moves: dex.moves as Entries,
  items: dex.items as Entries,
  abilities: dex.abilities as Entries,
};

describe.each([
  ["Portuguese", pt as Record<string, string>],
  ["Japanese", ja as Record<string, string>],
])("%s descriptions", (_, translations) => {
  const pairs = Object.entries(translations);

  it("cover every move, item and ability of Champions", () => {
    const missing = [TABLES.moves, TABLES.items, TABLES.abilities]
      .flatMap((table) => Object.values(table))
      .filter(({ description }) => description && !(description in translations));
    expect(missing.map(({ name, description }) => `${name}: ${description}`)).toEqual([]);
  });

  it("keep the placeholders the app fills in", () => {
    const count = (text: string) => text.split("$effect_chance").length;
    expect(pairs.filter(([english, text]) => count(english) !== count(text))).toEqual([]);
  });

  it("have no empty text", () => {
    expect(pairs.filter(([, text]) => !text.trim())).toEqual([]);
  });
});

describe("Japanese names", () => {
  it.each(Object.keys(TABLES) as (keyof typeof TABLES)[])("cover the %s of Champions", (kind) => {
    const known: Record<string, string> = names[kind];
    const missing = Object.values(TABLES[kind]).filter(({ name }) => !known[name]);
    // Too new for PokéAPI's tables: it shows in English until OVERRIDES has it.
    expect(missing.map(({ name }) => name).filter((name) => name !== "Special Order")).toEqual([]);
  });

  it("are written in Japanese", () => {
    const latin = Object.entries({ ...names.pokemon, ...names.moves, ...names.abilities }).filter(
      ([, name]) => !/[ぁ-ゖァ-ヺ一-鿿]/.test(name),
    );
    expect(latin.map(([english]) => english)).toEqual([]);
  });

  it("tell every Pokémon apart", () => {
    const counts = new Map<string, string[]>();
    for (const [english, name] of Object.entries(names.pokemon)) {
      counts.set(name, [...(counts.get(name) ?? []), english]);
    }
    expect([...counts.values()].filter((same) => same.length > 1)).toEqual([]);
  });
});
