import { describe, expect, it } from "vitest";
import { DEX, makeChampions, META } from "@/test/champions-fixtures";
import {
  BUNDLED_SOURCE,
  findChampionsPokemon,
  hydrateChampions,
  hydrateTeams,
  pickSource,
} from "./champions";

describe("hydrateChampions", () => {
  const data = makeChampions();

  it("lists Pokémon and megas in dex order, without battle forms", () => {
    expect(data.list.map(({ id }) => id)).toEqual([
      "charizard",
      "charizardmegay",
      "aegislash",
      "rillaboom",
    ]);
  });

  it("gives forms the moves and the usage of their base", () => {
    const mega = data.byId.get("charizardmegay")!;
    expect(mega.kind).toBe("mega");
    expect(mega.species).toBe("charizard");
    expect(mega.moves).toEqual(["heatwave", "overheat", "protect"]);
    expect(data.byId.get("aegislashblade")).toMatchObject({ kind: "battle", species: "aegislash" });
    expect(data.megasOf.get("charizard")).toEqual([mega]);
  });

  it("turns counts into shares and win rates", () => {
    const charizard = data.usage.get("charizard")!;
    expect(charizard.winRate).toBeCloseTo(80 / 120);
    expect(charizard.moves[0]).toEqual({ id: "protect", count: 10, share: 0.5 });
    expect(charizard.mates[0]).toMatchObject({ id: "rillaboom", share: 0.5, winRate: 0.75 });
    expect(charizard.builds[0]).toMatchObject({ share: 0.5, winRate: 0.8 });
    expect(data.moveUsage.get("protect")!.users[0]).toEqual({
      id: "rillaboom",
      count: 45,
      share: 0.75,
    });
  });

  it("refuses files in another format", () => {
    const source = { version: "x", generatedAt: "2026-01-01", remote: true };
    expect(() => hydrateChampions({ ...DEX, schema: 2 }, META, source)).toThrow();
    expect(() => hydrateChampions(DEX, { ...META, schema: 2 }, source)).toThrow();
  });
});

describe("findChampionsPokemon", () => {
  const data = makeChampions();

  it("accepts slugs, PokéAPI ids and Showdown ids", () => {
    for (const key of ["charizard-mega-y", "10035", "charizardmegay", " Charizard-Mega-Y "]) {
      expect(findChampionsPokemon(data, key)?.id).toBe("charizardmegay");
    }
    expect(findChampionsPokemon(data, "missingno")).toBeUndefined();
  });
});

describe("hydrateTeams", () => {
  it("knows which Pokémon mega evolves from the held stone", () => {
    const [team] = hydrateTeams(
      {
        schema: 1,
        teams: [
          {
            player: "Ana",
            placing: 1,
            record: [9, 1, 0],
            tournament: 0,
            sets: [
              ["charizard", "charizarditey", "blaze", "timid", ["heatwave"]],
              ["rillaboom", null, null, null, []],
            ],
          },
        ],
        tournaments: [{ id: "t1", name: "Cup", date: "2026-01-20", players: 64 }],
      },
      makeChampions().items,
    );
    expect(team).toMatchObject({ wins: 9, losses: 1, ties: 0, tournament: { name: "Cup" } });
    expect(team.sets.map((set) => set.mega)).toEqual(["charizardmegay", null]);
  });
});

describe("pickSource", () => {
  const after = new Date(Date.parse(BUNDLED_SOURCE.generatedAt) + 1000).toISOString();
  const before = new Date(Date.parse(BUNDLED_SOURCE.generatedAt) - 1000).toISOString();

  it("prefers the refreshed copy only when it is newer", () => {
    expect(pickSource({ schema: 1, version: "abc123", generatedAt: after })).toEqual({
      version: "abc123",
      generatedAt: after,
      remote: true,
    });
    expect(pickSource({ schema: 1, version: "abc123", generatedAt: before })).toBe(BUNDLED_SOURCE);
  });

  it("ignores missing, incompatible or malformed answers", () => {
    expect(pickSource(null)).toBe(BUNDLED_SOURCE);
    expect(pickSource({ schema: 2, version: "abc", generatedAt: after })).toBe(BUNDLED_SOURCE);
    expect(pickSource({ schema: 1, version: "../x", generatedAt: after })).toBe(BUNDLED_SOURCE);
    expect(pickSource({ schema: 1, version: "abc", generatedAt: "soon" })).toBe(BUNDLED_SOURCE);
  });
});
