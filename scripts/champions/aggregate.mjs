/**
 * Turns raw tournament teams into the numbers the app shows: usage, win rate,
 * tiers, builds, teammates, cores and top teams. Pure functions only.
 */

/** Share of teams a Pokémon needs before it can be ranked. */
export const MIN_TIER_USAGE = 0.06;
const MIN_MEGA_USAGE = 0.01;
const Z_90 = 1.645;
const TOP_TEAMS = 60;
const TEAMS_PER_POKEMON = 4;
/** Games two Pokémon must have met in for their results to say something. */
const MIN_MATCHUP_GAMES = 100;

/**
 * Lower bound of the 90% Wilson interval of a win rate. Rewards results that
 * are both good and backed by many matches.
 */
export function wilsonLowerBound(wins, matches, z = Z_90) {
  if (matches <= 0) return 0;
  const rate = wins / matches;
  const z2 = z * z;
  const center = rate + z2 / (2 * matches);
  const margin = z * Math.sqrt((rate * (1 - rate) + z2 / (4 * matches)) / matches);
  return (center - margin) / (1 + z2 / matches);
}

const TIER_CUTS = [
  ["S", 1.35],
  ["A", 0.6],
  ["B", -0.2],
  ["C", -1.1],
];

/** Splits scores into tiers by their distance from the mean, in std. deviations. */
export function assignTiers(entries) {
  const tiers = new Map();
  if (entries.length === 0) return tiers;
  const mean = entries.reduce((sum, entry) => sum + entry.score, 0) / entries.length;
  const variance = entries.reduce((sum, entry) => sum + (entry.score - mean) ** 2, 0) / entries.length;
  const deviation = Math.sqrt(variance) || 1;
  for (const { id, score } of entries) {
    const z = (score - mean) / deviation;
    tiers.set(id, TIER_CUTS.find(([, cut]) => z >= cut)?.[0] ?? "D");
  }
  return tiers;
}

/** How far a team went: 0 for last place, +1 for each time the field halves. */
export function placingScore(placing, players) {
  if (!placing || placing > players) return 0;
  return Math.log2(players / placing);
}

const round = (value, digits = 4) => Number(value.toFixed(digits));

class Counter {
  constructor() {
    this.map = new Map();
  }
  add(key, amount = 1) {
    if (key !== null && key !== undefined) this.map.set(key, (this.map.get(key) ?? 0) + amount);
  }
  top(limit = Infinity, min = 1) {
    return [...this.map]
      .filter(([, count]) => count >= min)
      .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
      .slice(0, limit);
  }
}

class Record {
  constructor() {
    /** Teams it was on. */
    this.count = 0;
    this.wins = 0;
    this.matches = 0;
  }
  /** Win rates only count players who finished the event: people drop when losing. */
  add(team) {
    this.count += 1;
    if (!team.finished) return;
    this.wins += team.wins;
    this.matches += team.wins + team.losses + team.ties;
  }
  get score() {
    return wilsonLowerBound(this.wins, this.matches);
  }
  toJSON() {
    return { count: this.count, wins: this.wins, matches: this.matches };
  }
}

const getOrCreate = (map, key, create) => {
  let value = map.get(key);
  if (!value) {
    value = create();
    map.set(key, value);
  }
  return value;
};

const buildKey = (set) => `${set.ability}|${set.item}|${set.moves.join(",")}`;

/** All combinations of `size` elements, keeping the input order. */
export function combinations(items, size, start = 0, prefix = []) {
  if (prefix.length === size) return [prefix];
  const result = [];
  for (let index = start; index < items.length; index += 1) {
    result.push(...combinations(items, size, index + 1, [...prefix, items[index]]));
  }
  return result;
}

function summarizeBuilds(builds, totalTeams) {
  const minTeams = Math.max(2, Math.min(8, Math.round(totalTeams * 0.004)));
  const candidates = [...builds.values()].filter(
    (build) => build.record.count >= minTeams && build.set.moves.length === 4 && build.set.item && build.set.ability,
  );
  const strongest = [...candidates].sort((a, b) => b.record.score - a.record.score).slice(0, 5);
  const popular = [...candidates].sort((a, b) => b.record.count - a.record.count).slice(0, 5);

  return [...new Set([...strongest, ...popular])]
    .sort((a, b) => b.record.score - a.record.score)
    .map((build) => ({
      ability: build.set.ability,
      item: build.set.item,
      moves: build.set.moves,
      ...build.record.toJSON(),
      natures: build.natures.top(2),
      mates: build.mates.top(5).map(([id]) => id),
    }));
}

/**
 * How teams with one Pokémon do against teams with another. Games where both
 * sides have one of the two say nothing about them, so they don't count. Mega
 * Evolutions go apart too, by the stone the Pokémon holds.
 *
 * @param {object[]} teams
 * @param {[winner: number, loser: number][]} matches  indexes of `teams`
 */
export function summarizeMatchups(teams, matches, items, minGames = MIN_MATCHUP_GAMES) {
  // Pokémon and Mega Evolutions on each team, with the species they belong to.
  const members = teams.map((team) => {
    const found = new Map();
    for (const { species, item } of team.sets) {
      found.set(species, species);
      const mega = item ? items[item]?.megaStone?.[species] : null;
      if (mega) found.set(mega, species);
    }
    return found;
  });
  const only = (team, other) => {
    const others = new Set(members[other].values());
    return [...members[team]].filter(([, species]) => !others.has(species)).map(([id]) => id);
  };

  const records = new Map();
  const pairs = new Map();
  for (const [winner, loser] of matches) {
    const won = only(winner, loser);
    const lost = only(loser, winner);
    for (const [ids, wins] of [[won, 1], [lost, 0]]) {
      for (const id of ids) {
        const record = getOrCreate(records, id, () => ({ wins: 0, games: 0 }));
        record.wins += wins;
        record.games += 1;
      }
    }
    for (const a of won) {
      for (const b of lost) {
        // One record for the two, from the side of the first in the alphabet.
        const [first, second] = a < b ? [a, b] : [b, a];
        const pair = getOrCreate(pairs, `${first}|${second}`, () => ({ first, second, wins: 0, games: 0 }));
        pair.games += 1;
        if (first === a) pair.wins += 1;
      }
    }
  }

  const kept = [...pairs.values()].filter((pair) => pair.games >= minGames);
  const ids = [...records]
    .filter(([, { games }]) => games >= minGames)
    .map(([id]) => id)
    .sort();
  const position = new Map(ids.map((id, index) => [id, index]));
  return {
    games: matches.length,
    ids,
    records: ids.map((id) => [records.get(id).wins, records.get(id).games]),
    pairs: kept
      .map(({ first, second, wins, games }) => [position.get(first), position.get(second), wins, games])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]),
  };
}

/**
 * @param {object} input
 * @param {{id: string, name: string, date: string, players: number}[]} input.tournaments
 * @param {object[]} input.teams  see parseTeam in limitless.mjs
 * @param {[winner: number, loser: number][]} [input.matches]  indexes of `teams`
 * @param {Record<string, {megaStone: Record<string, string> | null}>} input.items
 */
export function aggregate({ tournaments, teams, matches = [], items }) {
  const totalTeams = teams.length;
  const species = new Map();
  const megas = new Map();
  const usage = { moves: new Map(), items: new Map(), abilities: new Map() };
  const cores = { 2: new Map(), 3: new Map() };

  // Recent half of the period against the first half, for the trend arrows.
  const dates = tournaments.map((tournament) => tournament.date).sort();
  const middle = dates[Math.floor(dates.length / 2)] ?? "";
  const isRecent = (team) => tournaments[team.tournament].date >= middle;
  const recentTeams = teams.filter(isRecent).length;

  const trackUsage = (kind, key, pokemon) => {
    if (key) getOrCreate(usage[kind], key, () => new Counter()).add(pokemon);
  };

  for (const team of teams) {
    const recent = isRecent(team);
    const members = [...new Set(team.sets.map((set) => set.species))].sort();

    for (const set of team.sets) {
      const entry = getOrCreate(species, set.species, () => ({
        record: new Record(),
        recent: 0,
        moves: new Counter(),
        items: new Counter(),
        abilities: new Counter(),
        natures: new Counter(),
        mates: new Map(),
        builds: new Map(),
      }));
      entry.record.add(team);
      if (recent) entry.recent += 1;
      entry.items.add(set.item);
      entry.abilities.add(set.ability);
      entry.natures.add(set.nature);
      trackUsage("items", set.item, set.species);
      trackUsage("abilities", set.ability, set.species);
      for (const move of set.moves) {
        entry.moves.add(move);
        trackUsage("moves", move, set.species);
      }

      const build = getOrCreate(entry.builds, buildKey(set), () => ({
        set,
        record: new Record(),
        natures: new Counter(),
        mates: new Counter(),
      }));
      build.record.add(team);
      build.natures.add(set.nature);

      for (const mate of members) {
        if (mate === set.species) continue;
        getOrCreate(entry.mates, mate, () => new Record()).add(team);
        build.mates.add(mate);
      }

      const mega = set.item ? items[set.item]?.megaStone?.[set.species] : null;
      if (mega) getOrCreate(megas, mega, () => ({ species: set.species, stone: set.item, record: new Record() })).record.add(team);
    }

    for (const size of [2, 3]) {
      for (const group of combinations(members, size)) {
        getOrCreate(cores[size], group.join("|"), () => ({ members: group, record: new Record() })).record.add(team);
      }
    }
  }

  // --- Tiers --------------------------------------------------------------
  const ranked = [...species]
    .filter(([, entry]) => entry.record.count / totalTeams >= MIN_TIER_USAGE)
    .map(([id, entry]) => ({ id, score: entry.record.score }));
  const tiers = assignTiers(ranked);

  const rankedMegas = [...megas]
    .filter(([, entry]) => entry.record.count / totalTeams >= MIN_MEGA_USAGE)
    .map(([id, entry]) => ({ id, score: entry.record.score }));
  const megaTiers = assignTiers(rankedMegas);

  // --- Top teams ----------------------------------------------------------
  const scored = teams
    .map((team, index) => ({
      team,
      index,
      score: placingScore(team.placing, tournaments[team.tournament].players),
    }))
    .filter(({ team, score }) => score > 0 && team.sets.length === 6)
    .sort((a, b) => b.score - a.score || b.team.wins - a.team.wins);

  const keptTeams = new Map();
  const keep = ({ team, index }) => {
    if (!keptTeams.has(index)) keptTeams.set(index, team);
    return index;
  };
  scored.slice(0, TOP_TEAMS).forEach(keep);

  // --- Per Pokémon --------------------------------------------------------
  const teamsBySpecies = new Map();
  for (const entry of scored) {
    for (const set of entry.team.sets) {
      const list = getOrCreate(teamsBySpecies, set.species, () => []);
      if (list.length < TEAMS_PER_POKEMON) list.push(entry);
    }
  }

  const pokemon = {};
  const byUsage = [...species].sort((a, b) => b[1].record.count - a[1].record.count);
  byUsage.forEach(([id, entry], index) => {
    const share = entry.record.count / totalTeams;
    const recentShare = recentTeams > 0 ? entry.recent / recentTeams : share;
    const earlierTeams = totalTeams - recentTeams;
    const earlierShare = earlierTeams > 0 ? (entry.record.count - entry.recent) / earlierTeams : share;
    pokemon[id] = {
      rank: index + 1,
      usage: round(share),
      trend: round(recentShare - earlierShare),
      tier: tiers.get(id) ?? null,
      score: round(entry.record.score),
      ...entry.record.toJSON(),
      moves: entry.moves.top(14),
      items: entry.items.top(12),
      abilities: entry.abilities.top(4),
      natures: entry.natures.top(8),
      mates: [...entry.mates]
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 12)
        .map(([mate, record]) => [mate, record.count, record.wins, record.matches]),
      builds: summarizeBuilds(entry.builds, entry.record.count),
      teams: (teamsBySpecies.get(id) ?? []).map(keep),
    };
  });

  const teamIds = [...keptTeams.keys()];
  const teamPosition = new Map(teamIds.map((id, position) => [id, position]));
  for (const entry of Object.values(pokemon)) {
    entry.teams = entry.teams.map((id) => teamPosition.get(id));
  }

  // --- Cores --------------------------------------------------------------
  const summarizeCores = (size) => {
    const minTeams = Math.max(12, Math.round(totalTeams * (size === 2 ? 0.02 : 0.01)));
    const candidates = [...cores[size].values()].filter((core) => core.record.count >= minTeams);
    const strongest = [...candidates].sort((a, b) => b.record.score - a.record.score).slice(0, 40);
    const popular = [...candidates].sort((a, b) => b.record.count - a.record.count).slice(0, 40);
    return [...new Set([...strongest, ...popular])]
      .sort((a, b) => b.record.score - a.record.score)
      .map((core) => ({ members: core.members, ...core.record.toJSON() }));
  };

  const summarizeUsage = (kind) =>
    Object.fromEntries(
      [...usage[kind]]
        .map(([id, users]) => [id, users.top()])
        .map(([id, users]) => [id, { count: users.reduce((sum, [, n]) => sum + n, 0), users: users.slice(0, 8) }])
        .sort((a, b) => b[1].count - a[1].count),
    );

  const usedTournaments = [...new Set([...keptTeams.values()].map((team) => team.tournament))];
  const tournamentPosition = new Map(usedTournaments.map((id, position) => [id, position]));

  const meta = {
    totals: {
      tournaments: tournaments.length,
      teams: totalTeams,
      matches: Math.round(teams.reduce((sum, team) => sum + team.wins + team.losses + team.ties, 0) / 2),
      lastEvent: dates.at(-1) ?? null,
    },
    pokemon,
    megas: Object.fromEntries(
      [...megas]
        .sort((a, b) => b[1].record.count - a[1].record.count)
        .map(([id, entry]) => [
          id,
          {
            species: entry.species,
            stone: entry.stone,
            usage: round(entry.record.count / totalTeams),
            tier: megaTiers.get(id) ?? null,
            score: round(entry.record.score),
            ...entry.record.toJSON(),
          },
        ]),
    ),
    moves: summarizeUsage("moves"),
    items: summarizeUsage("items"),
    abilities: summarizeUsage("abilities"),
    cores: { pairs: summarizeCores(2), trios: summarizeCores(3) },
    // Without games, the app goes by types, moves and Speed alone.
    ...(matches.length > 0 ? { matchups: summarizeMatchups(teams, matches, items) } : {}),
  };

  const topTeams = {
    teams: [...keptTeams.values()].map((team) => ({
      player: team.player,
      placing: team.placing,
      record: [team.wins, team.losses, team.ties],
      tournament: tournamentPosition.get(team.tournament),
      sets: team.sets.map((set) => [set.species, set.item, set.ability, set.nature, set.moves]),
    })),
    tournaments: usedTournaments.map((id) => tournaments[id]),
  };

  return { meta, topTeams };
}
