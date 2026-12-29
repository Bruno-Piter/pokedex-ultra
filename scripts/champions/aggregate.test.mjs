import { describe, expect, it } from "vitest";
import {
  aggregate,
  assignTiers,
  combinations,
  placingScore,
  summarizeMatchups,
  wilsonLowerBound,
} from "./aggregate.mjs";

describe("wilsonLowerBound", () => {
  it("trusts large samples more than small ones", () => {
    expect(wilsonLowerBound(3, 3)).toBeLessThan(wilsonLowerBound(600, 1000));
    expect(wilsonLowerBound(500, 1000)).toBeCloseTo(0.474, 3);
    expect(wilsonLowerBound(0, 0)).toBe(0);
  });
});

describe("assignTiers", () => {
  it("splits scores by their distance from the mean", () => {
    const tiers = assignTiers(
      [0.6, 0.5, 0.5, 0.5, 0.5, 0.5, 0.4].map((score, index) => ({ id: String(index), score })),
    );
    expect(tiers.get("0")).toBe("S");
    expect(tiers.get("3")).toBe("B");
    expect(tiers.get("6")).toBe("D");
  });

  it("handles equal scores and empty lists", () => {
    expect([...assignTiers([{ id: "a", score: 0.5 }]).values()]).toEqual(["B"]);
    expect(assignTiers([]).size).toBe(0);
  });
});

describe("placingScore", () => {
  it("grows each time the field halves", () => {
    expect(placingScore(1, 64)).toBe(6);
    expect(placingScore(8, 64)).toBe(3);
    expect(placingScore(64, 64)).toBe(0);
    expect(placingScore(null, 64)).toBe(0);
  });
});

describe("combinations", () => {
  it("lists every group once", () => {
    expect(combinations(["a", "b", "c"], 2)).toEqual([["a", "b"], ["a", "c"], ["b", "c"]]);
    expect(combinations([1, 2, 3, 4, 5, 6], 3)).toHaveLength(20);
  });
});

describe("aggregate", () => {
  const set = (species, item = "sash") => ({
    species,
    item,
    ability: "ability",
    nature: "jolly",
    moves: ["m1", "m2", "m3", "m4"],
  });
  const team = (index, species, result = {}) => ({
    tournament: index,
    player: "Player",
    placing: 1,
    wins: 3,
    losses: 1,
    ties: 0,
    finished: true,
    sets: species.map((entry) => (typeof entry === "string" ? set(entry) : entry)),
    ...result,
  });
  const six = ["a", "b", "c", "d", "e", "f"];
  const input = {
    tournaments: [
      { id: "old", name: "Old", date: "2026-01-01", players: 32 },
      { id: "new", name: "New", date: "2026-01-10", players: 64 },
    ],
    teams: [
      ...Array.from({ length: 10 }, () => team(0, ["a", "b"])),
      ...Array.from({ length: 9 }, () => team(1, ["a", set("c", "stone")])),
      // Dropped out after losing: counts for usage, not for the win rate.
      team(1, ["a"], { finished: false, wins: 0, losses: 5 }),
      team(1, six, { placing: 2 }),
    ],
    items: { sash: { megaStone: null }, stone: { megaStone: { c: "cmega" } } },
  };
  const { meta, topTeams } = aggregate(input);

  it("counts teams, and wins only from players who finished", () => {
    expect(meta.totals).toMatchObject({ tournaments: 2, teams: 21, lastEvent: "2026-01-10" });
    expect(meta.pokemon.a).toMatchObject({ rank: 1, usage: 1, count: 21, wins: 60, matches: 80 });
  });

  it("compares the recent half of the season with the first", () => {
    expect(meta.pokemon.b.trend).toBeLessThan(0);
    expect(meta.pokemon.c.trend).toBeGreaterThan(0);
  });

  it("recognizes megas by the stone", () => {
    expect(meta.megas.cmega).toMatchObject({ species: "c", stone: "stone", count: 9 });
    expect(Object.keys(meta.megas)).toEqual(["cmega"]);
  });

  it("finds teammates and builds", () => {
    expect(meta.pokemon.a.mates[0].slice(0, 2)).toEqual(["b", 11]);
    expect(meta.pokemon.a.builds[0]).toMatchObject({
      ability: "ability",
      item: "sash",
      count: 21,
      natures: [["jolly", 21]],
    });
  });

  it("only ranks Pokémon above the usage cut", () => {
    const rare = aggregate({
      ...input,
      teams: [...Array.from({ length: 40 }, () => team(0, ["a"])), team(1, ["z"])],
    });
    expect(rare.meta.pokemon.a.tier).not.toBeNull();
    expect(rare.meta.pokemon.z.tier).toBeNull();
  });

  it("keeps complete teams and points to them by position", () => {
    expect(topTeams.teams).toHaveLength(1);
    expect(topTeams.teams[0].sets.map(([species]) => species)).toEqual(six);
    expect(topTeams.tournaments[topTeams.teams[0].tournament].id).toBe("new");
    expect(meta.pokemon.f.teams).toEqual([0]);
  });
});

describe("summarizeMatchups", () => {
  const items = { stone: { megaStone: { c: "cmega" } } };
  const team = (...species) => ({
    sets: species.map((entry) => (entry === "cmega" ? { species: "c", item: "stone" } : { species: entry, item: null })),
  });
  const teams = [team("a", "x"), team("b", "x"), team("a", "b"), team("cmega"), team("c")];
  const times = (count, match) => Array.from({ length: count }, () => match);
  /** How often the first won against the second. */
  const find = ({ ids, pairs }, first, second) => {
    const pair = pairs.find(([a, b]) => ids[a] === first && ids[b] === second);
    return pair?.slice(2);
  };

  it("counts who won, once for the two", () => {
    const result = summarizeMatchups(teams, [...times(3, [0, 1]), ...times(2, [1, 0])], items, 5);
    expect(find(result, "a", "b")).toEqual([3, 5]);
    expect(result.pairs).toHaveLength(1);
    expect(result.records[result.ids.indexOf("a")]).toEqual([3, 5]);
  });

  it("skips what both teams have", () => {
    const result = summarizeMatchups(teams, times(5, [0, 1]), items, 5);
    expect(result.ids).not.toContain("x");
    // One team has both a and b: that game is about x against b.
    const mirror = summarizeMatchups(teams, times(5, [0, 2]), items, 5);
    expect(mirror.pairs.map(([a, b]) => [mirror.ids[a], mirror.ids[b]])).toEqual([["b", "x"]]);
  });

  it("leaves out pairs with few games", () => {
    expect(summarizeMatchups(teams, times(4, [0, 1]), items, 5).pairs).toEqual([]);
  });

  it("counts megas apart, but not against their own kind", () => {
    const result = summarizeMatchups(teams, times(5, [3, 0]), items, 5);
    expect(find(result, "a", "cmega")).toEqual([0, 5]);
    expect(find(result, "a", "c")).toEqual([0, 5]);
    expect(summarizeMatchups(teams, times(5, [3, 4]), items, 5).pairs).toEqual([]);
  });
});
