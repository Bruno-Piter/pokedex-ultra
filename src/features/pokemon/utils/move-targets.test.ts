import { describe, expect, it } from "vitest";
import dex from "../../../../data/champions/dex.json";
import facts from "../../../../data/details/moves.json";
import {
  getTargetGroup,
  hitsMany,
  matchesTarget,
  MOVE_TARGET_LABELS,
  TARGET_GROUPS,
} from "./move-targets";

describe("move targets", () => {
  it("groups them the way people look for them", () => {
    expect(getTargetGroup("normal")).toBe("single");
    expect(getTargetGroup("allAdjacentFoes")).toBe("foes");
    expect(getTargetGroup("allAdjacent")).toBe("around");
    expect(getTargetGroup("allySide")).toBe("own");
    expect(getTargetGroup("foeSide")).toBe("field");
    expect(getTargetGroup(undefined)).toBeUndefined();
  });

  it("filters by group, and lets everything through without one", () => {
    expect(matchesTarget("allAdjacent", "around")).toBe(true);
    expect(matchesTarget("allAdjacent", "foes")).toBe(false);
    expect(matchesTarget(undefined, "all")).toBe(true);
    expect(matchesTarget(undefined, "single")).toBe(false);
  });

  it("knows the moves that hit more than one Pokémon", () => {
    expect(["allAdjacentFoes", "allAdjacent", "normal", "all"].map(hitsMany)).toEqual([true, true, false, false]);
  });

  it("covers every target in the data", () => {
    const moves: { target: string }[] = [...Object.values(facts), ...Object.values(dex.moves)];
    for (const target of new Set(moves.map((move) => move.target))) {
      expect(TARGET_GROUPS, target).toContain(getTargetGroup(target));
      for (const labels of Object.values(MOVE_TARGET_LABELS)) expect(labels[target], target).toBeTruthy();
    }
  });
});
