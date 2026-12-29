import type {
  ChampionsData,
  ChampionsMove,
  ChampionsPokemon,
  GameRecord,
} from "@/lib/data/champions";
import { getBuilds } from "@/features/champions/utils/form-builds";
import { calcChampionsStat, getNature } from "@/features/champions/utils/stats";
import type { PokemonTypeName } from "@/features/pokemon/utils/format";
import { hitsMany } from "@/features/pokemon/utils/move-targets";
import { getDefensiveMultiplier } from "@/features/pokemon/utils/type-effectiveness";

/**
 * Who does well against a Pokémon. Every team has six, so a single result says
 * little about two of them: tournament games go together with what each one's
 * usual moves do to the other, and with who moves first.
 */

export type CounterReason =
  | { kind: "hits"; move: string; type: string; multiplier: number }
  /** A multiplier of 0 is an immunity. */
  | { kind: "resists"; type: string; multiplier: number }
  | { kind: "faster" };

export type Counter = {
  pokemon: ChampionsPokemon;
  reasons: CounterReason[];
  /**
   * Teams with it against teams with the other one, next to what both of their
   * usual win rates would give. Null when they haven't met enough.
   */
  result: { winRate: number; games: number; expected: number } | null;
};

// ---------------------------------------------------------------------------
// What each one brings to the fight
// ---------------------------------------------------------------------------

/** A move has to be on this share of the teams to count on it. */
const MIN_MOVE_SHARE = 0.2;
/** And on this one to be something the Pokémon is known for. */
const MAIN_MOVE_SHARE = 0.4;
const WEAK_POWER = 45;
/** Stat points of someone who wants a stat, and of everyone else. */
const TRAINED = 32;
const UNTRAINED = 4;

/** Types an ability takes no damage from. */
const IMMUNITIES: Record<string, string> = {
  levitate: "ground",
  eartheater: "ground",
  flashfire: "fire",
  wellbakedbody: "fire",
  waterabsorb: "water",
  stormdrain: "water",
  dryskin: "water",
  voltabsorb: "electric",
  lightningrod: "electric",
  motordrive: "electric",
  sapsipper: "grass",
};

/** Abilities that halve the damage of some types. */
const HALVED: Record<string, readonly string[]> = {
  thickfat: ["fire", "ice"],
  heatproof: ["fire"],
  waterbubble: ["fire"],
  purifyingsalt: ["ghost"],
};

/** Abilities that turn Normal moves into another type and make them stronger. */
const NORMAL_BECOMES: Record<string, string> = {
  aerilate: "flying",
  dragonize: "dragon",
  galvanize: "electric",
  pixilate: "fairy",
  refrigerate: "ice",
};

/** They hit every other turn. */
const TWO_TURN_MOVES = new Set([
  ...["blastburn", "frenzyplant", "gigaimpact", "hydrocannon", "hyperbeam", "rockwrecker"],
  ...["bounce", "dig", "dive", "fly", "phantomforce", "skyattack", "meteorbeam", "electroshot"],
]);
const SUN_MOVES = new Set(["solarbeam", "solarblade"]);
const SUN_ABILITIES = new Set(["drought", "megasol", "orichalcumpulse"]);

/** Without a move, it stands for a good one of that type. */
type Attack = {
  move: ChampionsMove | null;
  type: string;
  /** What accuracy, targets and number of hits do to the power. */
  factor: number;
  share: number;
};

type Fighter = {
  pokemon: ChampionsPokemon;
  ability: string | undefined;
  attacks: Attack[];
  slowed: boolean;
};

function averageHits(move: ChampionsMove, ability: string | undefined): number {
  const hits = move.effects?.hits;
  if (!hits) return 1;
  if (!Array.isArray(hits)) return hits;
  // Two to five hits land three times on average.
  return ability === "skilllink" ? hits[1] : (hits[0] + hits[1] - 1) / 2;
}

function toAttack(move: ChampionsMove, share: number, ability: string | undefined): Attack[] {
  // Moves whose user faints trade one Pokémon for another.
  if (move.category === "status" || move.effects?.faints) return [];
  const changed = move.type === "normal" && ability ? NORMAL_BECOMES[ability] : undefined;
  const waits =
    TWO_TURN_MOVES.has(move.id) || (SUN_MOVES.has(move.id) && !SUN_ABILITIES.has(ability ?? ""));
  const factor =
    averageHits(move, ability) *
    ((move.accuracy ?? 100) / 100) *
    (hitsMany(move.target) ? 0.75 : 1) *
    (waits ? 0.5 : 1) *
    (changed ? 1.2 : 1);
  return [{ move, type: changed ?? move.type, factor, share }];
}

/** The largest limit a value reaches, as in the tables of moves that go by weight. */
const step = (value: number, table: readonly (readonly [limit: number, power: number])[]) =>
  table.find(([limit]) => value >= limit)?.[1] ?? 0;

function getPower(move: ChampionsMove | null, user: ChampionsPokemon, target: ChampionsPokemon): number {
  if (!move) return 80;
  if (move.power) return move.power;
  if (move.id === "lowkick" || move.id === "grassknot") {
    return step(target.weight, [[200, 120], [100, 100], [50, 80], [25, 60], [10, 40], [0, 20]]);
  }
  if (move.id === "heavyslam" || move.id === "heatcrash") {
    return step(user.weight / target.weight, [[5, 120], [4, 100], [3, 80], [2, 60], [0, 40]]);
  }
  return 0;
}

/** What a Pokémon usually fights with, in tournaments. */
function makeFighter(data: ChampionsData, pokemon: ChampionsPokemon): Fighter {
  const usage = data.usage.get(pokemon.species);
  const isMega = pokemon.kind === "mega";
  const ability = (isMega ? undefined : usage?.abilities[0]?.id) ?? pokemon.abilities[0];

  // A Mega Evolution has its own moves: the ones of the builds with its stone.
  const builds = isMega ? getBuilds(data, pokemon) : [];
  const held = builds.reduce((sum, build) => sum + build.count, 0);
  const shares = new Map<string, number>();
  for (const build of builds) {
    for (const id of build.moves) shares.set(id, (shares.get(id) ?? 0) + build.count / held);
  }
  if (shares.size === 0) usage?.moves.forEach(({ id, share }) => shares.set(id, share));

  const attacks = [...shares].flatMap(([id, share]) => {
    const move = data.moves.get(id);
    return move && share >= MIN_MOVE_SHARE ? toAttack(move, share, ability) : [];
  });
  return {
    pokemon,
    ability,
    // Nobody uses it: a good move of each of its types.
    attacks:
      attacks.length > 0
        ? attacks
        : pokemon.types.map((type) => ({ move: null, type, factor: 1, share: 1 })),
    slowed: getNature(usage?.natures[0]?.id ?? "").down === "speed",
  };
}

// ---------------------------------------------------------------------------
// One against the other
// ---------------------------------------------------------------------------

function getMultiplier(type: string, move: ChampionsMove | null, target: Fighter): number {
  const { ability, pokemon } = target;
  if (ability && IMMUNITIES[ability] === type) return 0;
  const multiplier =
    getDefensiveMultiplier(type as PokemonTypeName, pokemon.types) *
    (move?.id === "freezedry" && pokemon.types.includes("water") ? 4 : 1) *
    (ability && HALVED[ability]?.includes(type) ? 0.5 : 1);
  return ability === "wonderguard" && multiplier < 2 ? 0 : multiplier;
}

type Hit = Attack & {
  power: number;
  multiplier: number;
  /** Damage as a share of the target's HP. */
  damage: number;
};

function hit(attack: Attack, user: Fighter, target: Fighter): Hit {
  const { move, type } = attack;
  const power = getPower(move, user.pokemon, target.pokemon) * attack.factor;
  const multiplier = getMultiplier(type, move, target);
  const own = user.pokemon.stats;
  const other = target.pokemon.stats;
  const physical = move ? move.category === "physical" : own.attack >= own["special-attack"];
  const strong = user.ability === "hugepower" || user.ability === "purepower" ? 2 : 1;
  const attackStat =
    move?.id === "foulplay"
      ? calcChampionsStat("attack", other.attack, UNTRAINED)
      : move?.id === "bodypress"
        ? calcChampionsStat("defense", own.defense, TRAINED)
        : physical
          ? calcChampionsStat("attack", own.attack, TRAINED) * strong
          : calcChampionsStat("special-attack", own["special-attack"], TRAINED);
  const defense =
    physical || move?.id === "psyshock" || move?.id === "psystrike"
      ? calcChampionsStat("defense", other.defense, UNTRAINED)
      : calcChampionsStat("special-defense", other["special-defense"], UNTRAINED);
  const sameType = user.pokemon.types.includes(type)
    ? user.ability === "adaptability"
      ? 2
      : 1.5
    : 1;
  // The game's formula at level 50, with an average roll.
  const damage =
    power === 0 ? 0 : ((22 * power * attackStat) / defense / 50 + 2) * sameType * multiplier * 0.925;
  return { ...attack, power, multiplier, damage: damage / calcChampionsStat("hp", other.hp, TRAINED) };
}

/** The strongest move, trusting less the ones few teams have. */
function bestHit(user: Fighter, target: Fighter): Hit | undefined {
  const worth = ({ damage, share }: Hit) => damage * (0.5 + Math.min(0.5, share));
  return user.attacks
    .map((attack) => hit(attack, user, target))
    .sort((a, b) => worth(b) - worth(a))[0];
}

type Duel = {
  /** From −1 (loses badly) to a bit over 1. */
  score: number;
  reasons: CounterReason[];
};

/** How a Pokémon does against another, going only by their usual moves, types and Speed. */
function compare(one: Fighter, other: Fighter): Duel {
  const best = bestHit(one, other);
  const worst = bestHit(other, one);
  const faster = !one.slowed && one.pokemon.stats.speed > other.pokemon.stats.speed;

  // Whoever knocks out first takes little back.
  let dealt = Math.min(1, best?.damage ?? 0);
  let taken = Math.min(1, worst?.damage ?? 0);
  if (dealt === 1 && faster) taken *= 0.4;
  else if (taken === 1 && !faster) dealt *= 0.4;

  const reasons: CounterReason[] = [];
  if (best?.move && best.multiplier > 1) {
    reasons.push({ kind: "hits", move: best.move.id, type: best.type, multiplier: best.multiplier });
  }
  const seen = new Set<string>();
  const usual = other.attacks
    .filter(({ share }) => share >= MAIN_MOVE_SHARE)
    .map((attack) => hit(attack, other, one))
    .sort((a, b) => a.multiplier - b.multiplier || b.power - a.power);
  for (const { type, multiplier, power } of usual) {
    // Weak moves are there for what else they do: only an immunity stops that.
    if (multiplier >= 1 || (multiplier > 0 && power < WEAK_POWER)) continue;
    if (seen.has(type) || seen.size === 2) continue;
    seen.add(type);
    reasons.push({ kind: "resists", type, multiplier });
  }
  if (faster) reasons.push({ kind: "faster" });
  return { score: dealt - taken + (faster ? 0.1 : 0), reasons };
}

// ---------------------------------------------------------------------------
// Tournament games
// ---------------------------------------------------------------------------

/**
 * Two Pokémon change the result of a game by little: in the season of December
 * 2026, about 1.7 points either way. That makes this many games weigh as much
 * as knowing nothing.
 */
const PRIOR_GAMES = 850;
/** What a point of win rate is worth next to a duel's score. */
const RESULT_WEIGHT = 15;

const logit = (rate: number) => Math.log(rate / (1 - rate));
const logistic = (value: number) => 1 / (1 + Math.exp(-value));
const toRate = ({ wins, games }: GameRecord) => (wins + 1) / (games + 2);

/** How often one should win against another, by how often each of them wins. */
export function expectedRate(own: GameRecord, other: GameRecord): number {
  return logistic(logit(toRate(own)) - logit(toRate(other)));
}

/** How much more than expected a Pokémon wins against another, once chance is taken out. */
export function getLift({ wins, games }: GameRecord, expected: number): number {
  return (wins - expected * games) / (games + PRIOR_GAMES);
}

// ---------------------------------------------------------------------------
// The list
// ---------------------------------------------------------------------------

/** Pokémon rarer than this in tournaments aren't suggested. */
const MIN_USAGE = 0.005;
/** Neither are the ones whose teams lose this much: they answer nobody well. */
const MIN_WIN_RATE = 0.45;
/** A form has to be on this share of the teams with the Pokémon. */
const MIN_FORM_SHARE = 0.25;

/** Good Pokémon in tournaments, in the forms they usually fight in. */
function getCandidates(data: ChampionsData): ChampionsPokemon[] {
  const { records } = data.matchups;
  return [...data.usage.values()].flatMap((usage) => {
    if (usage.usage < MIN_USAGE) return [];
    const megas = (data.megasOf.get(usage.id) ?? []).map((pokemon) => ({
      pokemon,
      share: (data.megaUsage.get(pokemon.id)?.count ?? 0) / usage.count,
    }));
    const forms = [{ pokemon: data.byId.get(usage.id), share: 1 - megas.reduce((sum, { share }) => sum + share, 0) }, ...megas];
    return forms.flatMap(({ pokemon, share }) => {
      if (!pokemon || share < MIN_FORM_SHARE) return [];
      // A form few teams have goes by all the teams with the Pokémon.
      const record = records.get(pokemon.id) ?? records.get(pokemon.species);
      return record && toRate(record) < MIN_WIN_RATE ? [] : [pokemon];
    });
  });
}

/** The Pokémon that do best against one, the best first. */
export function getCounters(data: ChampionsData, pokemon: ChampionsPokemon, limit = 6): Counter[] {
  const { records, against } = data.matchups;
  const target = makeFighter(data, pokemon);
  const met = against.get(pokemon.id);
  const others = records.get(pokemon.id);

  const ranked = getCandidates(data)
    .filter((candidate) => candidate.species !== pokemon.species)
    .map((candidate) => {
      const { score, reasons } = compare(makeFighter(data, candidate), target);
      const own = records.get(candidate.id);
      const record = met?.get(candidate.id);
      const expected = own && others ? expectedRate(own, others) : 0.5;
      const lift = record ? getLift(record, expected) : 0;
      return {
        pokemon: candidate,
        reasons,
        lift,
        score: score + lift * RESULT_WEIGHT,
        result: record
          ? { winRate: record.wins / record.games, games: record.games, expected }
          : null,
      };
    })
    // Being faster alone, or winning less than expected, doesn't make a counter.
    .filter(
      ({ reasons, lift, score }) =>
        score > 0 && lift >= 0 && reasons.some(({ kind }) => kind !== "faster"),
    )
    .sort((a, b) => b.score - a.score);

  const seen = new Set<string>();
  const list: Counter[] = [];
  for (const { pokemon: found, reasons, result } of ranked) {
    // One form of each Pokémon.
    if (seen.has(found.species) || list.length === limit) continue;
    seen.add(found.species);
    list.push({ pokemon: found, reasons, result });
  }
  return list;
}
