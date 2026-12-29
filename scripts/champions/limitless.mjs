/**
 * Collects Pokémon Champions tournament results from the public Limitless API
 * (https://docs.limitlesstcg.com/developer.html). No key is needed; the API
 * allows 50 requests every 5 minutes, which this module respects by reading
 * the rate-limit headers.
 */
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { mapPool, request, sleep } from "./http.mjs";
import { toId } from "./ids.mjs";

const API = "https://play.limitlesstcg.com/api";
const PAGE_SIZE = 100;
const MAX_PAGES = 15;
/** Smaller events are mostly test runs and skew the win rates. */
export const MIN_PLAYERS = 16;

/** Tournaments whose games are read one by one, from the largest. */
const PAIRED_TOURNAMENTS = 80;
/** Vercel gives the whole update 30 minutes: past this, it goes on with the games it has. */
const MATCHES_TIME_LIMIT_MS = 20 * 60_000;

/** Side formats played under the same regulation, but with extra rules. */
const SPECIAL_RULES =
  /\b(mono\w*|uu|nu|ou|draft|little cup|lc|no megas?|megaless|off[- ]?meta|randoms?|singles|bss|1v1|roster)\b/i;

// ---------------------------------------------------------------------------
// Rate limit
// ---------------------------------------------------------------------------

/** "50-in-5min"; r=44; t=101 → { remaining: 44, reset: 101 } */
export function parseRateLimit(header) {
  const remaining = /\br=(\d+)/.exec(header ?? "")?.[1];
  const reset = /\bt=(\d+)/.exec(header ?? "")?.[1];
  return remaining === undefined ? null : { remaining: Number(remaining), reset: Number(reset ?? 300) };
}

function createClient({ log }) {
  let blockedUntil = 0;

  return async function get(route) {
    for (;;) {
      const wait = blockedUntil - Date.now();
      if (wait <= 0) break;
      await sleep(wait + Math.random() * 400);
    }
    const response = await request(`${API}${route}`);
    const limit = parseRateLimit(response.headers.get("ratelimit"));
    // Keep a few requests in reserve for the ones already in flight.
    if (limit && limit.remaining <= 4 && blockedUntil < Date.now()) {
      blockedUntil = Date.now() + (limit.reset + 2) * 1000;
      log(`  rate limit reached, waiting ${limit.reset}s…`);
    }
    if (!response.ok) throw new Error(`${response.status} ${route}`);
    return response.json();
  };
}

// ---------------------------------------------------------------------------
// Picking the tournaments of the current regulation
// ---------------------------------------------------------------------------

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Matches the ways organizers write "M-D": M-D, MD, M/D, M D, Reg D… */
function regulationPattern(id) {
  const [series, letter] = id.split("-");
  if (!letter) return new RegExp(`\\b${escape(id)}\\b`, "i");
  return new RegExp(
    `\\b${escape(series)}\\s?[-/ ]?\\s?${escape(letter)}\\b|\\breg(ulation)?\\.?\\s*(set\\s*)?${escape(letter)}\\b`,
    "i",
  );
}

/** Names often use decorative letters ("𝗠-𝐃"); NFKC turns them into plain text. */
const plainName = (tournament) => tournament.name.normalize("NFKC");

export function createClassifier(currentId, otherIds) {
  const current = regulationPattern(currentId);
  const others = otherIds.map(regulationPattern);

  const mentionsCurrent = (t) => t.format === currentId || current.test(plainName(t));
  const mentionsOther = (t) => !mentionsCurrent(t) && others.some((pattern) => pattern.test(plainName(t)));

  return {
    mentionsCurrent,
    mentionsOther,
    isEligible(t, startDate) {
      if (t.players < MIN_PLAYERS || t.date.slice(0, 10) < startDate) return false;
      if (SPECIAL_RULES.test(plainName(t))) return false;
      // Many organizers leave the format as "custom" or forget to update it.
      return mentionsCurrent(t) || !mentionsOther(t);
    },
  };
}

/** First day on which most tournaments that name a regulation name this one. */
export function findRegulationStart(tournaments, classifier) {
  const days = new Map();
  for (const tournament of tournaments) {
    const day = tournament.date.slice(0, 10);
    const count = days.get(day) ?? { current: 0, other: 0 };
    if (classifier.mentionsCurrent(tournament)) count.current += 1;
    else if (classifier.mentionsOther(tournament)) count.other += 1;
    days.set(day, count);
  }
  const start = [...days]
    .sort(([a], [b]) => a.localeCompare(b))
    .find(([, { current, other }]) => current >= 3 && current > other);
  return start?.[0] ?? null;
}

async function listTournaments(get, classifier) {
  const tournaments = [];
  let seenCurrent = false;
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const batch = await get(`/tournaments?game=VGC&limit=${PAGE_SIZE}&page=${page}`);
    tournaments.push(...batch);
    const hasCurrent = batch.some(classifier.mentionsCurrent);
    seenCurrent ||= hasCurrent;
    // Newest first: a page without the current regulation is older than it.
    if (batch.length < PAGE_SIZE || (seenCurrent && !hasCurrent)) break;
  }
  return tournaments;
}

// ---------------------------------------------------------------------------
// Standings
// ---------------------------------------------------------------------------

function parseTeam(player, tournamentIndex, dex) {
  if (!player.decklist?.length) return { team: null, unknown: 0, total: 0 };
  const sets = [];
  let unknown = 0;
  for (const member of player.decklist) {
    const species = dex.resolveSpecies(toId(member.id));
    if (!species) {
      unknown += 1;
      continue;
    }
    const item = toId(member.item);
    const ability = toId(member.ability);
    sets.push({
      species,
      item: dex.items[item] ? item : null,
      ability: dex.abilitiesOf(species).includes(ability) ? ability : null,
      nature: toId(member.nature) || null,
      moves: [...new Set((member.attacks ?? []).map(toId))].filter((move) => dex.moves[move]).sort(),
    });
  }
  const { wins = 0, losses = 0, ties = 0 } = player.record ?? {};
  return {
    team: {
      tournament: tournamentIndex,
      player: player.name,
      user: player.player,
      placing: player.placing ?? null,
      wins,
      losses,
      ties,
      finished: player.drop == null,
      sets,
    },
    unknown,
    total: player.decklist.length,
  };
}

async function readCache(file, maxAgeHours = Infinity) {
  try {
    const { mtimeMs } = await stat(file);
    if (Date.now() - mtimeMs > maxAgeHours * 3_600_000) return null;
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return null;
  }
}

async function cached(file, maxAgeHours, load) {
  const hit = await readCache(file, maxAgeHours);
  if (hit) return hit;
  const value = await load();
  await writeFile(file, JSON.stringify(value));
  return value;
}

/** Results can still change on the day of the event. */
const isFinished = (tournament) => Date.now() - new Date(tournament.date).getTime() > 36 * 3_600_000;

/** Who beat whom. Byes, ties and games without a result are left out. */
export function readMatches(pairings, teamOf) {
  return pairings.flatMap(({ player1, player2, winner }) => {
    if (!player1 || !player2 || (winner !== player1 && winner !== player2)) return [];
    const won = teamOf.get(winner);
    const lost = teamOf.get(winner === player1 ? player2 : player1);
    return won === undefined || lost === undefined ? [] : [[won, lost]];
  });
}

/** The games of the largest tournaments, as [winner, loser] indexes of `teams`. */
async function collectMatches({ get, tournaments, teams, cacheDir, deadline, log }) {
  const teamsOf = tournaments.map(() => new Map());
  teams.forEach((team, index) => teamsOf[team.tournament].set(team.user, index));
  const largest = tournaments
    .map((tournament, index) => ({ tournament, index }))
    .sort((a, b) => b.tournament.players - a.tournament.players)
    .slice(0, PAIRED_TOURNAMENTS);

  let read = 0;
  const matches = await mapPool(
    largest,
    async ({ tournament, index }) => {
      const file = path.join(cacheDir, `${tournament.id}.pairings.json`);
      let pairings = await readCache(file);
      if (!pairings) {
        if (Date.now() > deadline) return [];
        try {
          const all = await get(`/tournaments/${tournament.id}/pairings`);
          pairings = all.map(({ player1, player2, winner }) => ({ player1, player2, winner }));
        } catch (error) {
          log(`  ! no games from ${tournament.name}: ${error.message}`);
          return [];
        }
        if (isFinished(tournament)) await writeFile(file, JSON.stringify(pairings));
      }
      read += 1;
      return readMatches(pairings, teamsOf[index]);
    },
    4,
  );
  const all = matches.flat();
  log(`  games: ${all.length} from ${read}/${largest.length} tournaments`);
  return all;
}

/**
 * Downloads every eligible tournament of the current regulation.
 * Standings are cached on disk: finished tournaments never change.
 */
export async function collectTournaments({ dex, cacheDir, log = console.log }) {
  const deadline = Date.now() + MATCHES_TIME_LIMIT_MS;
  const get = createClient({ log });
  await mkdir(cacheDir, { recursive: true });

  // Lists are kept for a few hours, so repeated runs don't burn the rate limit.
  const games = await cached(path.join(cacheDir, "_games.json"), 6, () => get("/games"));
  const formats = games.find((game) => game.id === "VGC")?.formats ?? {};
  // The API lists the newest regulation first.
  const [currentId, ...otherIds] = Object.keys(formats);
  if (!currentId) throw new Error("Limitless returned no VGC formats");

  const classifier = createClassifier(
    currentId,
    otherIds.filter((id) => id.includes("-")),
  );
  const listed = await cached(path.join(cacheDir, "_tournaments.json"), 6, () =>
    listTournaments(get, classifier),
  );
  const start = findRegulationStart(listed, classifier);
  if (!start) throw new Error(`Couldn't tell when regulation ${currentId} started`);

  const eligible = listed.filter((tournament) => classifier.isEligible(tournament, start));
  log(`Regulation ${currentId} since ${start}: ${eligible.length} tournaments with ${MIN_PLAYERS}+ players`);

  let done = 0;
  const standings = await mapPool(
    eligible,
    async (tournament) => {
      const file = path.join(cacheDir, `${tournament.id}.json`);
      let players = await readCache(file);
      if (!players) {
        try {
          players = await get(`/tournaments/${tournament.id}/standings`);
        } catch (error) {
          log(`  ! skipped ${tournament.name}: ${error.message}`);
          return null;
        }
        if (isFinished(tournament)) await writeFile(file, JSON.stringify(players));
      }
      done += 1;
      if (done % 25 === 0 || done === eligible.length) log(`  standings: ${done}/${eligible.length}`);
      return players;
    },
    4,
  );

  const tournaments = [];
  const teams = [];
  eligible.forEach((tournament, index) => {
    if (!standings[index]) return;
    const parsed = standings[index].map((player) => parseTeam(player, tournaments.length, dex));
    const total = parsed.reduce((sum, entry) => sum + entry.total, 0);
    const unknown = parsed.reduce((sum, entry) => sum + entry.unknown, 0);
    // Many Pokémon outside the game's roster: another ruleset.
    if (total === 0 || unknown / total > 0.1) return;
    const valid = parsed.map((entry) => entry.team).filter((team) => team && team.sets.length > 0);
    if (valid.length === 0) return;
    teams.push(...valid);
    tournaments.push({
      id: tournament.id,
      name: plainName(tournament).trim(),
      date: tournament.date,
      players: tournament.players,
    });
  });

  return {
    regulation: { id: currentId, name: formats[currentId], start },
    tournaments,
    teams,
    matches: await collectMatches({ get, tournaments, teams, cacheDir, deadline, log }),
  };
}
