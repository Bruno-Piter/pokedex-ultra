import { defineText } from "@/lib/i18n/language";

/** Who a move hits (Pokémon Showdown target names). */
export const MOVE_TARGET_LABELS = defineText<Record<string, string>>({
  en: {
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
  },
  pt: {
    normal: "Um alvo",
    any: "Qualquer alvo",
    adjacentFoe: "Um oponente",
    allAdjacentFoes: "Os dois oponentes",
    allAdjacent: "Todos ao redor",
    adjacentAlly: "Parceiro",
    adjacentAllyOrSelf: "Usuário ou parceiro",
    self: "Usuário",
    allies: "Usuário e parceiro",
    allySide: "Seu lado do campo",
    allyTeam: "Seu time inteiro",
    foeSide: "Lado do oponente",
    all: "Campo inteiro",
    randomNormal: "Oponente aleatório",
    scripted: "Último que atacou",
  },
});

/** Move traits that abilities and items care about. */
export const MOVE_FLAG_LABELS = defineText<Record<string, string>>({
  en: {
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
  },
  pt: {
    contact: "Faz contato",
    sound: "Golpe sonoro",
    punch: "Golpe de soco",
    bite: "Golpe de mordida",
    slicing: "Golpe cortante",
    bullet: "Golpe de bola ou bomba",
    pulse: "Golpe de pulso",
    wind: "Golpe de vento",
    dance: "Golpe de dança",
    powder: "Golpe de pó",
    heal: "Golpe de cura",
  },
});
