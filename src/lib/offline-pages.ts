/**
 * Pages that open offline even when they were never visited: their content
 * comes from data files the service worker already keeps.
 */
export const OFFLINE_PAGES = [
  "/",
  "/champions",
  "/champions/pokemon",
  "/champions/tier-list",
  "/champions/teams",
  "/champions/teams/builder",
  "/champions/moves",
  "/champions/items",
  "/champions/abilities",
  "/champions/effects",
  "/champions/types",
];

/** Precached under its own URL, so online visits still get the latest page. */
export function offlineCopy(path: string): string {
  return `${path}?offline`;
}
