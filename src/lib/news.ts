import news from "../../data/news.json";
import type { Localized } from "@/lib/i18n/language";

/** Something new in the app, in the words of who uses it. */
export type NewsItem = {
  id: string;
  /** Day it was published: "2026-12-29". */
  date: string;
  text: Localized<string>;
};

/** Everything that changed, newest first. New entries go at the top of data/news.json. */
export const NEWS: readonly NewsItem[] = news;

/**
 * How many of the newest entries to show: the ones of the last `days`, or five
 * when there are none.
 *
 * It also runs in lib/launch.ts, where it arrives as text: it can't use
 * anything outside its own body.
 */
export function countRecentNews(dates: readonly string[], today: Date, days: number): number {
  const first = new Date(today.getFullYear(), today.getMonth(), today.getDate() - days);
  return dates.filter((date) => new Date(`${date}T00:00:00`) >= first).length || 5;
}

export const NEWS_DAYS = 30;

/**
 * What the entry screen can show from this build on, so that the pages don't
 * carry the whole history. The two extra days are for clocks behind this one.
 */
export const ENTRY_NEWS = NEWS.slice(
  0,
  countRecentNews(
    NEWS.map(({ date }) => date),
    new Date(),
    NEWS_DAYS + 2,
  ),
);
