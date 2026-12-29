/**
 * What a move does besides damage, read from the values Pokémon Showdown keeps
 * for it: stat changes, status conditions, recoil, healing, number of hits…
 * Anything decided by code there (Curse, Dire Claw) is left to its description.
 */

const ALLY_TARGETS = new Set(["adjacentAlly", "adjacentAllyOrSelf", "allies", "allySide", "allyTeam"]);

/** The conditions with a name of their own on the screen. */
const CONDITIONS = new Set(["brn", "par", "slp", "frz", "psn", "tox", "confusion", "flinch"]);

const percent = ([part, whole]) => Math.round((part / whole) * 100);

const withChance = (chance, fields) => (chance && chance < 100 ? { chance, ...fields } : fields);

/** Who the main effect of a move lands on. */
function receiver(target) {
  if (target === "self") return "user";
  return ALLY_TARGETS.has(target) ? "ally" : "target";
}

export function readEffects(move) {
  const who = receiver(move.target);
  const boosts = [];
  const status = [];

  const add = (source, onWhom, chance) => {
    if (!source) return;
    const stats = Object.entries(source.boosts ?? {}).filter(([, stages]) => stages !== 0);
    if (stats.length > 0) boosts.push(withChance(chance, { who: onWhom, stats: Object.fromEntries(stats) }));
    for (const id of [source.status, source.volatileStatus]) {
      if (CONDITIONS.has(id)) status.push(withChance(chance, { id }));
    }
  };

  add(move, who);
  add(move.self, "user");
  add(move.selfBoost, "user");
  const secondaries = move.secondaries ?? (move.secondary ? [move.secondary] : []);
  for (const secondary of secondaries) {
    add(secondary, who, secondary.chance);
    add(secondary.self, "user", secondary.chance);
  }

  const effects = {
    ...(boosts.length > 0 ? { boosts } : {}),
    ...(status.length > 0 ? { status } : {}),
    ...(move.multihit ? { hits: move.multihit } : {}),
    ...(move.willCrit ? { crit: "always" } : move.critRatio > 1 ? { crit: "high" } : {}),
    ...(move.drain ? { drain: percent(move.drain) } : {}),
    ...(move.recoil ? { recoil: percent(move.recoil) } : {}),
    ...(move.heal ? { heal: percent(move.heal) } : {}),
    ...(move.selfSwitch ? { switch: "user" } : move.forceSwitch ? { switch: "target" } : {}),
    ...(move.ohko ? { ohko: true } : {}),
    ...(move.selfdestruct ? { faints: true } : {}),
  };
  return Object.keys(effects).length > 0 ? effects : null;
}
