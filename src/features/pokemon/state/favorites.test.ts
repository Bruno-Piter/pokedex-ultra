import { describe, expect, it } from "vitest";
import { parseFavorites } from "./favorites";

describe("parseFavorites", () => {
  it("reads the saved ids", () => {
    expect([...parseFavorites("[6,10034]")]).toEqual([6, 10034]);
  });

  it("starts over when what is saved isn't a list of ids", () => {
    expect(parseFavorites(null).size).toBe(0);
    expect(parseFavorites("oops").size).toBe(0);
    expect(parseFavorites('{"6":true}').size).toBe(0);
    expect([...parseFavorites('[6,"7",null,1.5]')]).toEqual([6]);
  });
});
