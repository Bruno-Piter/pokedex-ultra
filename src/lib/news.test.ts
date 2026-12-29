import { describe, expect, it } from "vitest";
import { LANGUAGES, type Language } from "@/lib/i18n/language";
import { countRecentNews, NEWS } from "./news";

describe("data/news.json", () => {
  it.each(NEWS.map((item) => [item.id, item] as const))("%s is in every language", (_, item) => {
    for (const language of Object.keys(LANGUAGES) as Language[]) {
      expect(item.text[language]?.trim(), language).toBeTruthy();
    }
    expect(Object.keys(item.text)).toHaveLength(Object.keys(LANGUAGES).length);
  });

  it("has no repeated id", () => {
    const ids = NEWS.map(({ id }) => id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
  });

  it("has ids without spaces, which separate them in the browser", () => {
    expect(NEWS.filter(({ id }) => !/^[a-z0-9-]+$/.test(id))).toEqual([]);
  });

  it("has real dates, none of them still to come", () => {
    const now = new Date().toISOString();
    const wrong = NEWS.filter(({ date }) => {
      const day = new Date(`${date}T00:00:00Z`);
      // "2026-02-30" becomes March 2.
      return Number.isNaN(day.getTime()) || !day.toISOString().startsWith(date) || date > now;
    });
    expect(wrong).toEqual([]);
  });

  it("goes from the newest to the oldest", () => {
    const dates = NEWS.map(({ date }) => date);
    expect(dates).toEqual(dates.toSorted().reverse());
  });
});

describe("countRecentNews", () => {
  const dates = ["2027-01-20", "2027-01-05", "2026-12-29", "2026-12-28", "2026-12-28", "2026-12-27"];

  it("counts what is up to 30 days old on that day", () => {
    expect(countRecentNews(dates, new Date(2027, 0, 28, 23, 59), 30)).toBe(3);
    expect(countRecentNews(dates, new Date(2027, 0, 28, 0, 1), 30)).toBe(3);
    expect(countRecentNews(dates, new Date(2027, 0, 29), 30)).toBe(2);
  });

  it("falls back to the five newest", () => {
    expect(countRecentNews(dates, new Date(2027, 5, 1), 30)).toBe(5);
  });

  it("works on its own, as the entry script gets it", () => {
    const alone = new Function(`return (${countRecentNews})`)() as typeof countRecentNews;
    expect(alone(dates, new Date(2027, 0, 28), 30)).toBe(3);
  });
});
