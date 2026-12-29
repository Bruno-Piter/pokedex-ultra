import { describe, expect, it } from "vitest";
import { createCatalogMatcher, toId } from "./ids.mjs";
import { createClassifier, findRegulationStart, parseRateLimit, readMatches } from "./limitless.mjs";

describe("toId", () => {
  it("matches Showdown ids", () => {
    expect(toId("Ninetales-Alola")).toBe("ninetalesalola");
    expect(toId("Flabébé")).toBe("flabebe");
    expect(toId(undefined)).toBe("");
  });
});

describe("createCatalogMatcher", () => {
  const catalog = [
    { id: 681, name: "aegislash-shield", speciesId: 681, isDefault: true },
    { id: 10026, name: "aegislash-blade", speciesId: 681, isDefault: false },
    { id: 678, name: "meowstic-male", speciesId: 678, isDefault: true },
    { id: 10025, name: "meowstic-female", speciesId: 678, isDefault: false },
    { id: 20001, name: "meowstic-female-mega", speciesId: 678, isDefault: false },
    { id: 10252, name: "tauros-paldea-aqua-breed", speciesId: 128, isDefault: false },
  ];
  const match = createCatalogMatcher(catalog, {
    aegislash: { name: "Aegislash", num: 681 },
    aegislashblade: { name: "Aegislash-Blade", baseSpecies: "Aegislash", forme: "Blade", num: 681 },
    meowsticf: { name: "Meowstic-F", baseSpecies: "Meowstic", forme: "F", num: 678 },
    meowsticfmega: { name: "Meowstic-F-Mega", baseSpecies: "Meowstic", forme: "F-Mega", num: 678 },
    taurospaldeaaqua: { name: "Tauros-Paldea-Aqua", baseSpecies: "Tauros", forme: "Paldea-Aqua", num: 128 },
    newform: { name: "New-Form", baseSpecies: "New", forme: "Form", num: 9999 },
  });

  it("finds default forms, whatever their slug", () => {
    expect(match("aegislash")?.id).toBe(681);
  });

  it("finds other forms, including the ones PokéAPI names differently", () => {
    expect(match("aegislashblade")?.id).toBe(10026);
    expect(match("meowsticf")?.id).toBe(10025);
    expect(match("meowsticfmega")?.id).toBe(20001);
    expect(match("taurospaldeaaqua")?.id).toBe(10252);
  });

  it("returns null for the unknown, so the build stops", () => {
    expect(match("newform")).toBeNull();
    expect(match("nothing")).toBeNull();
  });
});

describe("parseRateLimit", () => {
  it("reads the remaining requests and the reset time", () => {
    expect(parseRateLimit('"50-in-5min"; r=44; t=101')).toEqual({ remaining: 44, reset: 101 });
    expect(parseRateLimit(null)).toBeNull();
  });
});

describe("readMatches", () => {
  it("keeps the games with a winner between known teams", () => {
    const teams = new Map([["ana", 4], ["bia", 7]]);
    const pairings = [
      { player1: "ana", player2: "bia", winner: "bia" },
      { player1: "ana", player2: "bia", winner: 0 },
      { player1: "ana", winner: "ana" },
      { player1: "ana", player2: "without a team list", winner: "ana" },
    ];
    expect(readMatches(pairings, teams)).toEqual([[7, 4]]);
  });
});

describe("tournament selection", () => {
  const classifier = createClassifier("M-D", ["M-C", "M-B"]);
  const event = (name, extra = {}) => ({
    name,
    format: "CUSTOM",
    players: 32,
    date: "2026-12-05T18:00:00Z",
    ...extra,
  });

  it("recognizes the ways organizers write a regulation", () => {
    for (const name of ["Cup M-D", "Cup MD #3", "Reg D Open", "Regulation Set D", "𝗠-𝗗 Weekly"]) {
      expect(classifier.mentionsCurrent(event(name)), name).toBe(true);
    }
    expect(classifier.mentionsCurrent(event("Weekly", { format: "M-D" }))).toBe(true);
    expect(classifier.mentionsOther(event("Reg M-C Finals"))).toBe(true);
    expect(classifier.mentionsCurrent(event("Mad Doubles"))).toBe(false);
  });

  it("skips small, old, special and other-regulation events", () => {
    const start = "2026-12-02";
    expect(classifier.isEligible(event("Weekly Cup"), start)).toBe(true);
    expect(classifier.isEligible(event("Weekly Cup", { players: 15 }), start)).toBe(false);
    expect(classifier.isEligible(event("Weekly Cup", { date: "2026-12-01T10:00:00Z" }), start)).toBe(false);
    expect(classifier.isEligible(event("Monotype M-D"), start)).toBe(false);
    expect(classifier.isEligible(event("Reg M-C Cup"), start)).toBe(false);
  });

  it("starts on the first day most events use the regulation", () => {
    const day = (date, names) => names.map((name) => event(name, { date: `${date}T12:00:00Z` }));
    const tournaments = [
      ...day("2026-12-03", ["M-D", "M-D", "M-D"]),
      ...day("2026-12-02", ["M-D", "M-D", "M-D", "M-C"]),
      ...day("2026-12-01", ["M-D", "M-C", "M-C", "M-C"]),
    ];
    expect(findRegulationStart(tournaments, classifier)).toBe("2026-12-02");
    expect(findRegulationStart(day("2026-12-01", ["M-C"]), classifier)).toBeNull();
  });
});
