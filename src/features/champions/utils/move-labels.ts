/** Who a move hits (Pokémon Showdown target names). */
export const MOVE_TARGET_LABELS: Record<string, string> = {
  normal: "One target",
  any: "Any target",
  adjacentFoe: "One opponent",
  allAdjacentFoes: "Both opponents",
  allAdjacent: "Everyone around",
  adjacentAlly: "Partner",
  adjacentAllyOrSelf: "User or partner",
  self: "User",
  allies: "User and partner",
  allySide: "Your side",
  allyTeam: "Your whole team",
  foeSide: "Opponent's side",
  all: "Whole field",
  randomNormal: "Random opponent",
  scripted: "Last attacker",
};

/** Move traits that abilities and items care about. */
export const MOVE_FLAG_LABELS: Record<string, string> = {
  contact: "Makes contact",
  sound: "Sound move",
  punch: "Punch move",
  bite: "Bite move",
  slicing: "Slicing move",
  bullet: "Ball or bomb move",
  pulse: "Pulse move",
  wind: "Wind move",
  dance: "Dance move",
  powder: "Powder move",
  heal: "Healing move",
};
