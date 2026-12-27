/** Decides when scripts/champions/refresh.mjs collects new data. */

/** The latest 1st or 16th at 09:00 UTC, the same schedule as the cron in vercel.json. */
export function lastUpdateDue(now) {
  const dates = [0, -1].flatMap((offset) =>
    [16, 1].map((day) => Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, day, 9)),
  );
  return new Date(dates.find((date) => date <= now.getTime()));
}

export function isStale(version, now) {
  return Date.parse(version.generatedAt) < lastUpdateDue(now).getTime();
}

/** Usable copies, newest first. The first ones in the list win ties. */
export function rankCopies(copies, schema) {
  return copies
    .filter(({ version }) => version?.schema === schema && Date.parse(version.generatedAt) > 0)
    .sort((a, b) => Date.parse(b.version.generatedAt) - Date.parse(a.version.generatedAt));
}
