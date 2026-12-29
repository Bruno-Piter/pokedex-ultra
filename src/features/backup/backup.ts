import { parseTeams, type MyTeam } from "@/features/champions/utils/team-builder";
import { parseFavorites, type Favorites } from "@/features/pokemon/state/favorites";
import { defineText } from "@/lib/i18n/language";

/** What a backup keeps, as the app reads it from the device. */
export type Kept = { favorites: Favorites; teams: readonly MyTeam[] };

export type BackupFile =
  | ({ status: "ok" } & Kept)
  /** `newer`: made by a version of the app that this one doesn't know yet. */
  | { status: "invalid" | "newer" };

const APP = "pokedex-ultra";
const VERSION = 1;

/** The lists have the names they are saved under on the device. */
export function writeBackup({ favorites, teams }: Kept, now: Date): string {
  const backup = {
    app: APP,
    version: VERSION,
    savedAt: now.toISOString(),
    favorites: [...favorites],
    "champions-teams": teams,
  };
  return JSON.stringify(backup, null, 1);
}

/** "pokedex-ultra-2026-12-29.json", with the day where the user is. */
export function getBackupName(now: Date): string {
  const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()];
  return `${APP}-${day.map((part) => String(part).padStart(2, "0")).join("-")}.json`;
}

export function readBackup(text: string): BackupFile {
  let backup: Record<string, unknown> | null;
  try {
    // Editors may leave a mark at the start of the file.
    backup = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch {
    return { status: "invalid" };
  }
  if (backup?.app !== APP || !Number.isInteger(backup.version)) return { status: "invalid" };
  if (Number(backup.version) > VERSION) return { status: "newer" };
  const { favorites, "champions-teams": teams } = backup;
  if (!Array.isArray(favorites) || !Array.isArray(teams)) return { status: "invalid" };
  return {
    status: "ok",
    favorites: parseFavorites(JSON.stringify(favorites)),
    teams: parseTeams(JSON.stringify(teams)),
  };
}

/** Name of a team that joins another version of itself. */
const COPY = defineText({
  en: { name: (name: string) => (name ? `${name} (copy)` : "Copy") },
  pt: { name: (name) => (name ? `${name} (cópia)` : "Cópia") },
  ja: { name: (name) => (name ? `${name}（コピー）` : "コピー") },
});

const hasSameSets = (a: MyTeam, b: MyTeam) => JSON.stringify(a.sets) === JSON.stringify(b.sets);

/**
 * Adds a backup to what the device has, without changing or removing anything. A
 * team that differs from the saved one with the same id comes in as a copy, only
 * once however many times the same file is restored.
 */
export function addBackup(
  current: Kept,
  backup: Kept,
  language: keyof typeof COPY,
  createId: () => string,
): Kept & { added: { favorites: number; teams: number } } {
  const favorites = new Set([...current.favorites, ...backup.favorites]);
  const added: MyTeam[] = [];
  for (const team of backup.teams) {
    const all = [...current.teams, ...added];
    if (!all.some(({ id }) => id === team.id)) {
      added.push(team);
      continue;
    }
    const names = [team.name, ...Object.values(COPY).map(({ name }) => name(team.name))];
    if (all.some((other) => names.includes(other.name) && hasSameSets(other, team))) continue;
    added.push({ ...team, id: createId(), name: COPY[language].name(team.name) });
  }
  return {
    favorites,
    teams: [...added, ...current.teams],
    added: { favorites: favorites.size - current.favorites.size, teams: added.length },
  };
}
