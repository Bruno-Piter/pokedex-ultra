import { describe, expect, it } from "vitest";
import entries from "../../../data/voice/entries.json";

const SPECIES = 1025;
const list = Object.entries(entries);

describe("Pokédex entries", () => {
  it("cover every species, in dex order", () => {
    expect(list.map(([species]) => Number(species))).toEqual(
      Array.from({ length: SPECIES }, (_, index) => index + 1),
    );
  });

  it("start with the name and what kind of Pokémon it is", () => {
    const odd = list.filter(([, { name, text }]) => !text.startsWith(`${name}, o Pokémon `));
    expect(odd).toEqual([]);
  });

  it("have only what the voice can read, in a caption-sized length", () => {
    const odd = list.filter(([, { name, say, text }]) => {
      const body = text.slice(name.length);
      return (
        !/^[\p{L} ,.:?!-]+$/u.test(body) ||
        !/^[\p{L} -]+$/u.test(say) ||
        text.length < 110 ||
        text.length > 230
      );
    });
    expect(odd).toEqual([]);
  });

  it("are all different", () => {
    expect(new Set(list.map(([, { text }]) => text)).size).toBe(list.length);
  });
});
