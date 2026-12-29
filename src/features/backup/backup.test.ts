import { describe, expect, it } from "vitest";
import type { MyTeam } from "@/features/champions/utils/team-builder";
import { addBackup, getBackupName, readBackup, writeBackup, type Kept } from "./backup";

const team = (id: string, name: string, ...species: string[]): MyTeam => ({
  id,
  name,
  sets: species.map((name) => ({
    species: name,
    item: null,
    ability: null,
    nature: null,
    moves: ["protect"],
    points: { hp: 32 },
  })),
});

const kept = (favorites: number[], teams: MyTeam[]): Kept => ({
  favorites: new Set(favorites),
  teams,
});

let next = 0;
const add = (current: Kept, backup: Kept) =>
  addBackup(current, backup, "pt", () => `new${next++}`);

/** What the backup has after going through a file. */
function throughFile(backup: Kept): Kept {
  const read = readBackup(writeBackup(backup, new Date()));
  if (read.status !== "ok") throw new Error(read.status);
  return read;
}

const KEPT = kept([6, 10034], [team("a", "Chuva", "pelipper", "swampert"), team("b", "", "gengar")]);

describe("backup file", () => {
  it("brings everything back to an empty device", () => {
    const { favorites, teams, added } = add(kept([], []), throughFile(KEPT));
    expect(favorites).toEqual(KEPT.favorites);
    expect(teams).toEqual(KEPT.teams);
    expect(added).toEqual({ favorites: 2, teams: 2 });
  });

  it("says its version, and has the day in its name", () => {
    const now = new Date(2027, 0, 5, 23, 30);
    expect(JSON.parse(writeBackup(KEPT, now))).toMatchObject({ app: "pokedex-ultra", version: 1 });
    expect(getBackupName(now)).toBe("pokedex-ultra-2027-01-05.json");
  });

  it.each([
    ["an empty file", ""],
    ["something that isn't JSON", "PK\u0003\u0004"],
    ["null", "null"],
    ["a list", "[6]"],
    ["another app's file", '{"version":1,"favorites":[6],"champions-teams":[]}'],
    ["a file without version", '{"app":"pokedex-ultra","favorites":[6],"champions-teams":[]}'],
    ["a file without teams", '{"app":"pokedex-ultra","version":1,"favorites":[6]}'],
    ["lists of the wrong type", '{"app":"pokedex-ultra","version":1,"favorites":{},"champions-teams":""}'],
  ])("refuses %s", (_, text) => {
    expect(readBackup(text)).toEqual({ status: "invalid" });
  });

  it("recognizes a newer format", () => {
    expect(readBackup('{"app":"pokedex-ultra","version":2}')).toEqual({ status: "newer" });
  });

  it("leaves out what the app itself wouldn't read", () => {
    const text = JSON.stringify({
      app: "pokedex-ultra",
      version: 1,
      favorites: [6, "7", null],
      "champions-teams": [{ name: "no id" }, { id: "a", sets: [{ species: "gengar" }, 4] }],
    });
    const read = readBackup(`\uFEFF${text}`) as Kept;
    expect([...read.favorites]).toEqual([6]);
    expect(read.teams.map(({ id, sets }) => [id, sets.length])).toEqual([["a", 1]]);
  });
});

describe("addBackup", () => {
  it("keeps what the device has", () => {
    const current = kept([25], [team("c", "Sol", "torkoal")]);
    const { favorites, teams, added } = add(current, KEPT);
    expect([...favorites]).toEqual([25, 6, 10034]);
    expect(teams.map(({ id }) => id)).toEqual(["a", "b", "c"]);
    expect(added).toEqual({ favorites: 2, teams: 2 });
  });

  it("adds nothing the second time", () => {
    const once = add(kept([], []), throughFile(KEPT));
    const twice = add(throughFile(once), throughFile(KEPT));
    expect(twice.added).toEqual({ favorites: 0, teams: 0 });
    expect(twice.teams).toEqual(KEPT.teams);
  });

  it("adds another version of a team as a copy, only once", () => {
    const edited = kept([6, 10034], [team("a", "Chuva", "pelipper"), team("b", "", "gengar")]);
    const once = add(edited, throughFile(KEPT));
    expect(once.added).toEqual({ favorites: 0, teams: 1 });
    expect(once.teams.map(({ name }) => name)).toEqual(["Chuva (cópia)", "Chuva", ""]);
    expect(once.teams[0].sets).toEqual(KEPT.teams[0].sets);
    expect(once.teams[1]).toEqual(edited.teams[0]);
    expect(new Set(once.teams.map(({ id }) => id)).size).toBe(3);

    // Also when the language changed in between.
    const twice = addBackup(throughFile(once), throughFile(KEPT), "ja", () => "other");
    expect(twice.added).toEqual({ favorites: 0, teams: 0 });
  });

  it("keeps teams that are equal but were built apart", () => {
    const twins = kept([], [team("a", "", "gengar"), team("b", "", "gengar")]);
    expect(add(kept([], []), twins).added.teams).toBe(2);
  });
});
