/** "57%" from 0.57, with one decimal below 10% ("6.3%"). */
export function formatShare(share: number): string {
  const percent = share * 100;
  if (percent > 0 && percent < 0.1) return "<0.1%";
  return `${percent < 9.95 ? percent.toFixed(1).replace(/\.0$/, "") : Math.round(percent)}%`;
}

/** Win rates sit close together, so they always keep one decimal. */
export function formatWinRate(rate: number | null): string {
  return rate === null ? "—" : `${(rate * 100).toFixed(1)}%`;
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const FULL_DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function formatDate(date: string, withYear = false): string {
  // A bare "2026-12-02" would be read as UTC and could show the day before.
  const parsed = new Date(date.length === 10 ? `${date}T12:00:00` : date);
  return (withYear ? FULL_DATE_FORMAT : DATE_FORMAT).format(parsed);
}

export function formatPlacing(placing: number): string {
  const teens = placing % 100 >= 11 && placing % 100 <= 13;
  const suffix = teens ? "th" : (["th", "st", "nd", "rd"][placing % 10] ?? "th");
  return `${placing}${suffix}`;
}
