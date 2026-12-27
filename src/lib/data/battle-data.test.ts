import { describe, expect, it } from "vitest";
import { parseBattleRows, toShowdownId } from "./battle-data";

const row = (category: string, rank: number, name: string, percentage: number | null, points = {}) => ({
  category,
  rank,
  name,
  percentage_value: percentage,
  hp_points: "" as const,
  attack_points: "" as const,
  defense_points: "" as const,
  sp_atk_points: "" as const,
  sp_def_points: "" as const,
  speed_points: "" as const,
  ...points,
});

describe("toShowdownId", () => {
  it("drops spaces, punctuation and accents", () => {
    expect(toShowdownId("Will-O-Wisp")).toBe("willowisp");
    expect(toShowdownId("Flabébé")).toBe("flabebe");
    expect(toShowdownId("King's Rock")).toBe("kingsrock");
  });
});

describe("parseBattleRows", () => {
  const usage = parseBattleRows([
    row("move", 2, "Fake Out", 40),
    row("move", 1, "Wood Hammer", 91.5),
    row("held_item", 1, "Assault Vest", 60),
    row("held_item", 2, "", 1),
    row("teammate", 1, "Incineroar", null),
    row("stat_points", 1, "", 25, { hp_points: 32, attack_points: 32, speed_points: 2 }),
  ]);

  it("sorts each list by rank and turns percentages into shares", () => {
    expect(usage.moves).toEqual([
      { id: "woodhammer", name: "Wood Hammer", share: 0.915 },
      { id: "fakeout", name: "Fake Out", share: 0.4 },
    ]);
  });

  it("skips rows without a name", () => {
    expect(usage.items.map(({ id }) => id)).toEqual(["assaultvest"]);
  });

  it("reads stat points, with blanks as zero", () => {
    expect(usage.spreads).toEqual([
      {
        share: 0.25,
        points: {
          hp: 32,
          attack: 32,
          defense: 0,
          "special-attack": 0,
          "special-defense": 0,
          speed: 2,
        },
      },
    ]);
  });

  it("lists teammates without a share", () => {
    expect(usage.mates).toEqual([{ id: "incineroar", name: "Incineroar" }]);
  });
});
