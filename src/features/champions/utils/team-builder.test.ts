import { describe, expect, it } from "vitest";
import { makeChampions } from "@/test/champions-fixtures";
import { filterLearnset, getLearnset } from "./learnset";
import { getNatureEffect } from "./stats";
import {
  countPoints,
  createSet,
  getItemOptions,
  getRepeatedItems,
  keepKnown,
  parseTeams,
  setPoints,
  toTeamSet,
  type MySet,
} from "./team-builder";

const data = makeChampions();
const charizard = data.byId.get("charizard")!;
const makeSet = (set: Partial<MySet> = {}): MySet => ({ ...createSet(charizard, data), ...set });

describe("setPoints", () => {
  it("keeps each stat between 0 and 32", () => {
    expect(setPoints({}, "speed", 40)).toEqual({ speed: 32 });
    expect(setPoints({ speed: 10 }, "speed", -3)).toEqual({ speed: 0 });
    expect(setPoints({}, "speed", Number.NaN)).toEqual({ speed: 0 });
  });

  it("never spends more than 66 in total", () => {
    const points = setPoints({ attack: 32, speed: 32 }, "hp", 20);
    expect(points.hp).toBe(2);
    expect(countPoints(points)).toBe(66);
    // What the stat already had doesn't count against it.
    expect(setPoints(points, "speed", 32).speed).toBe(32);
  });
});

describe("parseTeams", () => {
  it("reads back what was saved", () => {
    const team = {
      id: "a",
      name: "Sun",
      sets: [
        makeSet({ item: "focussash", nature: "timid", moves: ["heatwave"], points: { speed: 32 } }),
      ],
    };
    expect(parseTeams(JSON.stringify([team]))).toEqual([team]);
  });

  it("ignores what isn't a team", () => {
    expect(parseTeams(null)).toEqual([]);
    expect(parseTeams("not json")).toEqual([]);
    expect(parseTeams('{"id":"a"}')).toEqual([]);
    expect(parseTeams('[null, 3, {"name":"no id"}]')).toEqual([]);
  });

  it("repairs broken sets", () => {
    const [team] = parseTeams(
      JSON.stringify([
        {
          id: "a",
          sets: [
            null,
            { item: "focussash" },
            {
              species: "charizard",
              item: 3,
              moves: ["a", "a", null, "b", "c", "d", "e"],
              points: { speed: 99, attack: "x", hp: 32, defense: 32 },
            },
          ],
        },
      ]),
    );
    expect(team.name).toBe("");
    expect(team.sets).toHaveLength(1);
    expect(team.sets[0]).toMatchObject({ item: null, ability: null, moves: ["a", "b", "c", "d"] });
    expect(countPoints(team.sets[0].points)).toBe(66);
  });

  it("holds six Pokémon at most", () => {
    const sets = Array.from({ length: 9 }, () => makeSet());
    expect(parseTeams(JSON.stringify([{ id: "a", sets }]))[0].sets).toHaveLength(6);
  });
});

describe("keepKnown", () => {
  const keep = (...sets: MySet[]) => keepKnown({ id: "a", name: "", sets }, data).sets;

  it("drops Pokémon the game doesn't have and repeated ones", () => {
    expect(keep(makeSet({ species: "missingno" }), makeSet(), makeSet())).toHaveLength(1);
  });

  it("drops moves, items and abilities that no longer fit", () => {
    const [set] = keep(
      makeSet({ item: "oldberry", ability: "grassysurge", moves: ["heatwave", "woodhammer"] }),
    );
    expect(set).toMatchObject({ item: null, ability: null, moves: ["heatwave"] });
  });

  it("only lets a Mega Stone stay with its own Pokémon", () => {
    const rillaboom = createSet(data.byId.get("rillaboom")!, data);
    expect(keep({ ...rillaboom, item: "charizarditey" })[0].item).toBeNull();
    expect(keep(makeSet({ item: "charizarditey" }))[0].item).toBe("charizarditey");
  });
});

describe("toTeamSet", () => {
  it("turns a held Mega Stone into the Mega Evolution", () => {
    expect(toTeamSet(makeSet({ item: "charizarditey" }), data).mega).toBe("charizardmegay");
    expect(toTeamSet(makeSet({ item: "focussash" }), data).mega).toBeNull();
    expect(toTeamSet(makeSet(), data).mega).toBeNull();
  });
});

describe("getItemOptions", () => {
  const options = (species: string, search = "") =>
    getItemOptions(data, data.byId.get(species)!, search).map(({ item }) => item.id);

  it("puts its own Mega Stones first and hides the others", () => {
    expect(options("charizard")).toEqual(["charizarditey", "sitrusberry", "focussash"]);
    expect(options("rillaboom")).toEqual(["sitrusberry", "focussash"]);
  });

  it("searches by name", () => {
    expect(options("charizard", "sash")).toEqual(["focussash"]);
  });
});

describe("getRepeatedItems", () => {
  it("finds items held twice, not empty hands", () => {
    const held = ["focussash", null, "sitrusberry", null, "focussash"];
    expect([...getRepeatedItems(held.map((item) => makeSet({ item })))]).toEqual(["focussash"]);
  });
});

describe("filterLearnset", () => {
  const find = (search: string, category: "all" | "status" = "all") =>
    filterLearnset(getLearnset(data, charizard), { search, category, target: "all" }).map(({ move }) => move.id);

  it("lists the most used moves first", () => {
    expect(find("")[0]).toBe("protect");
  });

  it("finds moves by name, category and type in both languages", () => {
    expect(find("heat")).toEqual(["heatwave", "overheat"]);
    expect(find("fire")).toEqual(["heatwave", "overheat"]);
    expect(find("fogo")).toEqual(["heatwave", "overheat"]);
    expect(find("", "status")).toEqual(["protect"]);
  });
});

describe("getNatureEffect", () => {
  it("tells what a nature raises and lowers", () => {
    expect(getNatureEffect("timid", "speed")).toBe("up");
    expect(getNatureEffect("timid", "attack")).toBe("down");
    expect(getNatureEffect("timid", "hp")).toBe("none");
    expect(getNatureEffect("hardy", "speed")).toBe("none");
    expect(getNatureEffect(null, "speed")).toBe("none");
  });
});
