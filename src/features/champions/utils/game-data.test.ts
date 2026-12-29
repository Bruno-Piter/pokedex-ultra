/** Checks the data that ships with the app against what the code expects. */
import { describe, expect, it } from "vitest";
import { hydrateChampions, type DexFile, type MetaFile } from "@/lib/data/champions";
import { POKEMON_TYPES } from "@/features/pokemon/utils/format";
import dex from "../../../../data/champions/dex.json";
import meta from "../../../../data/champions/meta.json";
import roster from "../../../../data/champions/roster.json";
import { EFFECT_GROUPS, getRelatedEffects } from "./effects";

const data = hydrateChampions(dex as unknown as DexFile, meta as unknown as MetaFile, {
  version: "test",
  generatedAt: "2026-01-01",
});

describe("bundled Champions data", () => {
  it("only mentions Pokémon, moves, items and abilities that exist", () => {
    for (const usage of data.usage.values()) {
      expect(data.byId.has(usage.id), usage.id).toBe(true);
      for (const { id } of usage.moves) expect(data.moves.has(id), id).toBe(true);
      for (const { id } of usage.items) expect(data.items.has(id), id).toBe(true);
      for (const { id } of usage.abilities) expect(data.abilities.has(id), id).toBe(true);
      for (const { id } of usage.mates) expect(data.byId.has(id), id).toBe(true);
    }
    for (const mega of data.megaUsage.values()) {
      expect(data.items.get(mega.stone)?.megaStone?.[mega.species], mega.id).toBe(mega.id);
    }
  });

  it("uses known types only", () => {
    const types = new Set<string>(POKEMON_TYPES);
    for (const pokemon of data.byId.values()) {
      for (const type of pokemon.types) expect(types.has(type), type).toBe(true);
    }
  });

  it("has a roster that matches the dex", () => {
    expect(roster).toEqual([...data.byPokemonId.keys()].sort((a, b) => a - b));
  });
});

describe("battle effects", () => {
  it("only point to moves, items and abilities of the game", () => {
    const tables = { move: data.moves, item: data.items, ability: data.abilities };
    for (const { effects } of EFFECT_GROUPS) {
      for (const { name, sources, combos } of effects) {
        for (const [kind, id] of [...(sources ?? []), ...(combos ?? [])]) {
          expect(tables[kind].has(id), `${name.en}: ${kind} ${id}`).toBe(true);
        }
      }
    }
  });

  it("have ids of their own", () => {
    const ids = EFFECT_GROUPS.flatMap(({ effects }) => effects.map(({ id }) => id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("show up on the moves, items and abilities they are about", () => {
    const related = (...args: Parameters<typeof getRelatedEffects>) =>
      getRelatedEffects(...args).map(({ effect }) => effect.id);
    expect(related("ability", "electricsurge")).toEqual(["electric-terrain"]);
    expect(related("move", "risingvoltage")).toEqual(["electric-terrain"]);
    expect(related("item", "terrainextender")).toHaveLength(4);
    expect(related("move", "scald", { status: [{ id: "brn", chance: 30 }] })).toEqual(["burn"]);
    expect(related("move", "tackle")).toEqual([]);
  });
});
