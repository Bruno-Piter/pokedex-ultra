/**
 * Showdown's descriptions are complete to a fault: some list dozens of moves or
 * Abilities, and others explain moves that left the games. These edits keep what
 * matters in a battle.
 */

const LOCKED = "an Ability tied to its form, such as Disguise or Stance Change";

/** Sentences that begin like this → a shorter version (null leaves them out). */
const REWRITES = [
  ["Camouflage transforms the user", null],
  ["This effect comes after other effects that change a move's type", null],
  ["Does not select Assist,", "Does not select moves that call or copy other moves, protect the user, or switch Pokémon."],
  ["X resets to 1 if this move fails,", "X resets to 1 if this move fails or if the user's last move was not a protection move."],
  ["Fails if the user has no item or is holding a Z-Crystal,", "Fails if the user has no item, if the target is already holding one, or if the item belongs to one of the two, such as a Mega Stone."],
  ["Fails if no move has been used, or if the last move used was Assist,", "Fails if no move has been used, or if it can't be copied, such as moves that protect the user, call other moves, or switch Pokémon."],
  ["If the target's Ability is As One, Battle Bond, Comatose, Disguise, Gulp Missile, Ice Face, Multitype, Power Construct, RKS System, Schooling, Shields Down, Stance Change, Tera Shift, Zen Mode, or Zero to Hero, this effect", `This effect does not happen if the target has ${LOCKED}.`],
  ["If the target's Ability is As One, Battle Bond, Comatose, Disguise, Gulp Missile, Ice Face, Multitype, Power Construct, RKS System, Schooling, Shields Down, Stance Change, Tera Shift, Zen Mode, or Zero to Hero, this move", `Fails if the target has ${LOCKED}.`],
  ["This move cannot cause Pokemon with the Sticky Hold Ability to lose their held item or cause", "This move cannot remove the item of a Pokémon with the Sticky Hold Ability, nor an item that belongs to its holder, such as a Plate or a Rusted Sword."],
  ["Switches the Mist, Light Screen,", "Switches screens, Safeguard, Mist, Tailwind, and entry hazards from the user's side to the opposing side and vice versa."],
  ["The target's item is not stolen if it is a Blue Orb,", "An item that belongs to one of the two Pokémon, such as a Plate or a Rusted Sword, is not stolen."],
  ["Does not change Ability if the user's or its ally's is As One,", `Does not change ${LOCKED}.`],
  ["Fails if both the user and its ally's Ability already matches the target,", "Fails if both already have the target's Ability, or if that Ability can't be copied, such as Disguise, Illusion, or Wonder Guard."],
  ["Fails if the target is already under this effect, if it has not made a move, if the move has 0 PP, or if the move is Assist,", "Fails if the target is already under this effect, if it has not made a move, if the move has 0 PP, or if the move is one that calls or copies other moves."],
  ["Fails if the target's Ability is As One, Battle Bond, Comatose, Disguise, Gulp Missile, Ice Face, Multitype, Power Construct, RKS System, Schooling, Shields Down, Stance Change, Tera Shift, Truant,", `Fails if the target has Truant or ${LOCKED}, or if the user's Ability can't be copied, such as Illusion or Wonder Guard.`],
  ["Fails if the target has not made a move, if the move has 0 PP, if the target is preparing to use Beak Blast,", "Fails if the target has not made a move, if the move has 0 PP, or if the move takes two turns, needs to recharge, or calls another move."],
  ["This move does not increase in power or remove the target's item if it is a Blue Orb,", "This move does not increase in power or remove an item that belongs to one of the two Pokémon, such as a Plate or a Rusted Sword."],
  ["The move must be a damaging move other than Beak Blast,", "The move must be a damaging move, and can't be a counterattack or one that steals items."],
  ["A random move is selected for use, other than After You,", "A random move is selected for use, other than moves that protect the user, call or copy other moves, and most signature moves."],
  ["Fails if the target has not made a move, if the user has Transformed, if the user already knows the move, or if the move is Assist,", "Fails if the target has not made a move, if the user has Transformed, if the user already knows the move, or if the move calls or copies other moves."],
  ["Fails if the user's Ability is As One,", `Fails if the user has ${LOCKED}, if both already have the same Ability, or if the target's can't be copied, such as Illusion or Wonder Guard.`],
  ["Fails if the target's Ability is As One, Battle Bond, Comatose, Disguise, Gulp Missile, Ice Face, Multitype, Power Construct, RKS System, Schooling, Shields Down, Simple,", `Fails if the target already has Simple, or has Truant or ${LOCKED}.`],
  ["Fails if the target has not made a move, if the user has Transformed, or if the move is Blazing Torque,", "Fails if the target has not made a move, if the user has Transformed, or if the user already knows the move."],
  ["Fails if either the user or the target's Ability is As One,", "Fails if either Ability can't be exchanged, such as Disguise, Illusion, or Wonder Guard."],
  ["This move cannot select Assist,", "This move cannot select moves that take two turns or that call or copy other moves."],
  ["A move that was blocked by Baneful Bunker,", "A move that was blocked by a protection move will not double this move's power."],
  ["Power doubles if the user's last move on the previous turn, including", "Power doubles if the user's last move on the previous turn failed or missed, or if something kept the user from moving."],
  ["Fails if both the user and the target have no held item,", "Fails if neither the user nor the target has an item, or if an item belongs to one of them, such as a Plate or a Rusted Sword."],
  ["Fails if the target's Ability is As One, Battle Bond, Comatose, Disguise, Gulp Missile, Ice Face, Insomnia,", `Fails if the target already has Insomnia, or has Truant or ${LOCKED}.`],
  ["Does not affect Pokemon with the As One, Battle Bond, Comatose, Disguise,", `Does not affect Pokémon with ${LOCKED}.`],
  ["Does not affect Pokemon with the Abilities As One,", "Does not affect Pokémon whose Ability can't be exchanged, such as Disguise, Illusion, or Wonder Guard."],
  ["Does not affect the As One, Battle Bond,", "Does not affect Abilities tied to a form, such as Disguise or Stance Change."],
  ["The Abilities that can be negated are Armor Tail,", "This covers Abilities that protect their holder, such as Levitate, Sturdy, Multiscale, Thick Fat, Flash Fire, Unaware, and Good as Gold."],
  ["Abilities that cannot be copied are As One,", "Some Abilities cannot be copied, such as Disguise, Illusion, Imposter, Stance Change, and Zero to Hero."],
  ["Does not affect Doom Desire,", "Does not affect multi-hit moves, two-turn moves, moves that have multiple targets, or moves such as Explosion, Fling, and Future Sight."],
  ["An item is not considered the last used if it was a popped Air Balloon,", "Items that were knocked off, stolen, or eaten by another Pokémon don't count, nor does a popped Air Balloon."],
  ["Fails if the user is holding an item, if the user has not held an item,", "Fails if the user is holding an item or never held one, or if the item was knocked off, stolen, eaten by another Pokémon, or was a popped Air Balloon."],
  ["Whether or not the user's evasiveness was changed, Body Slam,", "Whether or not the user's evasiveness was changed, moves that crush it, such as Body Slam, Dragon Rush, Heavy Slam, and Stomp, always hit and deal double damage while it is active."],
  ["If a secondary effect was removed, it also removes", "If a secondary effect was removed, the user loses no HP to Life Orb and recovers none from Shell Bell, and the target's Berserk, Color Change, Emergency Exit, Pickpocket, Wimp Out, Red Card, and Eject Button don't activate."],
  ["Attacks with secondary effects that are prevented include", "This covers any added chance (even 100%) to cause a status condition, confusion, or flinching, or to lower this Pokémon's stat stages, and the effect of moves such as Salt Cure and Throat Chop."],
  ["Fails if one of the target's moves is already disabled,", "Fails if one of the target's moves is already disabled, if the target has not made a move, or if it no longer knows the move."],
];

export function editSentence(sentence) {
  const rule = REWRITES.find(([start]) => sentence.startsWith(start));
  const edited = rule ? rule[1] : sentence;
  return (
    edited
      // Rounding never changes a decision.
      ?.replace(/,? (?:but |and )?rounded (?:half )?(?:down|up)\b/g, "")
      .replace(/ \(Mind Reader\)/g, "")
      .replace(/\bPokemon\b/g, "Pokémon") ?? null
  );
}

/** Rules that found nothing: Showdown changed its text. */
export function findUnusedRules(sentences) {
  return REWRITES.map(([start]) => start).filter(
    (start) => !sentences.some((sentence) => sentence.startsWith(start)),
  );
}
