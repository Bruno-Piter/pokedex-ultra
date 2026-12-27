import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isStale, lastUpdateDue, rankCopies } from "./schedule.mjs";

const due = (now) => lastUpdateDue(new Date(now)).toISOString();

describe("lastUpdateDue", () => {
  it("is the latest 1st or 16th, at 09:00 UTC", () => {
    expect(due("2027-01-20T00:00:00Z")).toBe("2027-01-16T09:00:00.000Z");
    expect(due("2027-01-16T09:00:00Z")).toBe("2027-01-16T09:00:00.000Z");
    expect(due("2027-01-16T08:59:59Z")).toBe("2027-01-01T09:00:00.000Z");
    expect(due("2027-01-01T08:00:00Z")).toBe("2026-12-16T09:00:00.000Z");
  });

  it("follows the cron in vercel.json", () => {
    const { crons } = JSON.parse(readFileSync(new URL("../../vercel.json", import.meta.url), "utf8"));
    expect(crons).toEqual([{ path: "/api/cron/champions", schedule: "0 9 1,16 * *" }]);
  });
});

describe("isStale", () => {
  it("asks for new data once per date", () => {
    const now = new Date("2027-01-01T09:20:00Z");
    expect(isStale({ generatedAt: "2026-12-27T05:38:27Z" }, now)).toBe(true);
    expect(isStale({ generatedAt: "2027-01-01T09:05:00Z" }, now)).toBe(false);
  });
});

describe("rankCopies", () => {
  const copy = (from, generatedAt, schema = 1) => ({ from, version: { schema, generatedAt } });

  it("puts the newest first and keeps the order on ties", () => {
    const ranked = rankCopies(
      [copy("repository", "2026-12-27"), copy("cache", "2027-01-16"), copy("site", "2027-01-16")],
      1,
    );
    expect(ranked.map(({ from }) => from)).toEqual(["cache", "site", "repository"]);
  });

  it("ignores missing, incompatible or undated copies", () => {
    const copies = [
      { from: "cache", version: null },
      copy("site", "2027-01-16", 2),
      copy("other", "soon"),
      copy("repository", "2026-12-27"),
    ];
    expect(rankCopies(copies, 1).map(({ from }) => from)).toEqual(["repository"]);
  });
});
