import { describe, expect, it } from "vitest";
import { hydrateChampions, type DexFile, type MetaFile } from "@/lib/data/champions";
import { DEX, META } from "@/test/champions-fixtures";
import dex from "../../../../data/champions/dex.json";
import meta from "../../../../data/champions/meta.json";
import { expectedRate, getCounters, getLift } from "./counters";

const source = { version: "test", generatedAt: "2026-01-21" };

/** Charizard attacks with Heat Wave and Rillaboom with Wood Hammer. */
function makeData(matchups?: MetaFile["matchups"], rillaboomAbility = "grassysurge") {
  const { rillaboom, charizard } = META.pokemon;
  return hydrateChampions(
    DEX,
    {
      ...META,
      matchups,
      megas: {},
      pokemon: {
        ...META.pokemon,
        rillaboom: { ...rillaboom, moves: [["woodhammer", 45]], abilities: [[rillaboomAbility, 50]] },
        charizard: { ...charizard, moves: [["heatwave", 18]] },
      },
    },
    source,
  );
}

const find = (data: ReturnType<typeof makeData>, id: string) => getCounters(data, data.byId.get(id)!);

describe("getCounters", () => {
  it("goes by types, moves and Speed when there are no games", () => {
    const [first, ...others] = find(makeData(), "rillaboom");
    expect(first.pokemon.id).toBe("charizard");
    expect(first.reasons).toEqual([
      { kind: "hits", move: "heatwave", type: "fire", multiplier: 2 },
      { kind: "resists", type: "grass", multiplier: 0.25 },
      { kind: "faster" },
    ]);
    expect(first.result).toBeNull();
    expect(others.map(({ pokemon }) => pokemon.id)).not.toContain("rillaboom");
  });

  it("doesn't suggest who loses", () => {
    expect(find(makeData(), "charizard").map(({ pokemon }) => pokemon.id)).not.toContain("rillaboom");
  });

  it("knows the abilities that stop a type", () => {
    // Heat Wave does nothing to it, and Charizard has nothing else.
    expect(find(makeData(undefined, "flashfire"), "rillaboom").map(({ pokemon }) => pokemon.id)).not.toContain("charizard");
  });

  const matchups = (wins: number) => ({
    games: 2000,
    ids: ["charizard", "rillaboom"],
    records: [[500, 1000], [500, 1000]] as [number, number][],
    pairs: [[0, 1, wins, 400]] as [number, number, number, number][],
  });

  it("shows the games between the two next to what was expected", () => {
    const [first] = find(makeData(matchups(240)), "rillaboom");
    expect(first.result).toMatchObject({ winRate: 0.6, games: 400 });
    expect(first.result?.expected).toBeCloseTo(0.5);
  });

  it("leaves out who should win but doesn't", () => {
    expect(find(makeData(matchups(160)), "rillaboom").map(({ pokemon }) => pokemon.id)).not.toContain("charizard");
  });
});

describe("results", () => {
  it("expects less against stronger teams", () => {
    const even = { wins: 500, games: 1000 };
    expect(expectedRate(even, even)).toBeCloseTo(0.5);
    expect(expectedRate(even, { wins: 550, games: 1000 })).toBeCloseTo(0.45, 2);
  });

  it("trusts small samples less", () => {
    const small = getLift({ wins: 7, games: 10 }, 0.5);
    const large = getLift({ wins: 700, games: 1000 }, 0.5);
    expect(small).toBeLessThan(0.01);
    expect(large).toBeGreaterThan(0.1);
  });
});

describe("with the data that ships with the app", () => {
  const data = hydrateChampions(dex as unknown as DexFile, meta as unknown as MetaFile, source);

  it("answers every Pokémon with others that exist, once each", () => {
    for (const pokemon of data.list) {
      const counters = getCounters(data, pokemon);
      expect(counters.length, pokemon.id).toBeGreaterThan(0);
      const species = counters.map((counter) => counter.pokemon.species);
      expect(new Set(species).size, pokemon.id).toBe(species.length);
      expect(species, pokemon.id).not.toContain(pokemon.species);
    }
  });
});
