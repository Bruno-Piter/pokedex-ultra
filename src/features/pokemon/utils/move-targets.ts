import { defineText } from "@/lib/i18n/language";

/** Who a move hits, in the groups people look for. */
export const TARGET_GROUPS = ["single", "foes", "around", "own", "field"] as const;
export type TargetGroup = (typeof TARGET_GROUPS)[number];
export type TargetFilter = "all" | TargetGroup;

/** Pokémon Showdown's names for the targets. */
const GROUP_OF: Record<string, TargetGroup> = {
  normal: "single",
  any: "single",
  adjacentFoe: "single",
  randomNormal: "single",
  scripted: "single",
  allAdjacentFoes: "foes",
  allAdjacent: "around",
  self: "own",
  adjacentAlly: "own",
  adjacentAllyOrSelf: "own",
  allies: "own",
  allySide: "own",
  allyTeam: "own",
  all: "field",
  foeSide: "field",
};

export function getTargetGroup(target: string | undefined): TargetGroup | undefined {
  return target === undefined ? undefined : GROUP_OF[target];
}

export function matchesTarget(target: string | undefined, filter: TargetFilter): boolean {
  return filter === "all" || getTargetGroup(target) === filter;
}

/** Hits more than one Pokémon, so it deals less damage to each in Doubles. */
export function hitsMany(target: string | undefined): boolean {
  const group = getTargetGroup(target);
  return group === "foes" || group === "around";
}

export const TARGET_GROUP_LABELS = defineText<Record<TargetFilter, string>>({
  en: {
    all: "Any target",
    single: "One target",
    foes: "All opponents",
    around: "Everyone, partner too",
    own: "User and allies",
    field: "Field",
  },
  pt: {
    all: "Qualquer alvo",
    single: "Um alvo",
    foes: "Todos os oponentes",
    around: "Todos, até o parceiro",
    own: "Usuário e aliados",
    field: "Campo",
  },
  ja: {
    all: "対象すべて",
    single: "1匹",
    foes: "相手全員",
    around: "味方も含む全員",
    own: "自分と味方",
    field: "場",
  },
});

/** Who a move hits, one label for each of Showdown's targets. */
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
  ja: {
    normal: "1匹",
    any: "好きな1匹",
    adjacentFoe: "相手1匹",
    allAdjacentFoes: "相手2匹",
    allAdjacent: "自分以外の全員",
    adjacentAlly: "味方",
    adjacentAllyOrSelf: "自分か味方",
    self: "自分",
    allies: "自分と味方",
    allySide: "味方の場",
    allyTeam: "味方全員",
    foeSide: "相手の場",
    all: "全体の場",
    randomNormal: "相手1匹（ランダム）",
    scripted: "最後に攻撃した相手",
  },
});
