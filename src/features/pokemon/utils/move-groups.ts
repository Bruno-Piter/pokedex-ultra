import {
  formatMoveEffect,
  getMoveStatsInGame,
  type DamageClass,
  type MoveInfo,
  type MovesIndex,
  type MoveStatsInGame,
} from "@/lib/data/moves";
import type { PokemonMove } from "@/features/pokemon/types";
import { titleCase } from "@/features/pokemon/utils/format";
import type { GameOption } from "@/features/pokemon/utils/version-group";
import { defineText } from "@/lib/i18n/language";

export type LearnMethodGroup =
  | "level-up"
  | "reminder"
  | "machine"
  | "egg"
  | "tutor"
  | "train"
  | "form-change"
  | "other";

const METHOD_GROUPS: Record<string, LearnMethodGroup> = {
  "level-up": "level-up",
  reminder: "reminder",
  machine: "machine",
  egg: "egg",
  "light-ball-egg": "egg",
  tutor: "tutor",
  train: "train",
  "form-change": "form-change",
};

/** In the order they are shown. */
const SECTION_ORDER: LearnMethodGroup[] = [
  "level-up",
  "reminder",
  "machine",
  "egg",
  "tutor",
  "train",
  "form-change",
  "other",
];

export const MOVE_SECTIONS = defineText<
  Record<LearnMethodGroup, { title: string; description?: string }>
>({
  en: {
    "level-up": { title: "Level up" },
    reminder: {
      title: "Move Reminder",
      description: "Only learnable through the Move Reminder.",
    },
    machine: { title: "TM / HM / TR" },
    egg: { title: "Egg moves" },
    tutor: { title: "Move Tutor" },
    train: {
      title: "Trainable moves",
      description: "Moves this Pokémon can be trained to use in Pokémon Champions.",
    },
    "form-change": { title: "Form change" },
    other: { title: "Other" },
  },
  pt: {
    "level-up": { title: "Subindo de nível" },
    reminder: {
      title: "Move Reminder",
      description: "Só se aprende com o Move Reminder.",
    },
    machine: { title: "TM / HM / TR" },
    egg: { title: "Golpes de ovo" },
    tutor: { title: "Move Tutor" },
    train: {
      title: "Golpes treináveis",
      description: "Golpes que este Pokémon pode ser treinado para usar no Pokémon Champions.",
    },
    "form-change": { title: "Mudança de forma" },
    other: { title: "Outros" },
  },
  ja: {
    "level-up": { title: "レベルアップ" },
    reminder: {
      title: "技を思い出す",
      description: "技を思い出すときだけ覚えられます。",
    },
    machine: { title: "わざマシン / ひでん / レコード" },
    egg: { title: "タマゴ技" },
    tutor: { title: "教え技" },
    train: {
      title: "トレーニングで覚える技",
      description: "ポケモンチャンピオンズで、このポケモンに覚えさせられる技。",
    },
    "form-change": { title: "フォルムチェンジ" },
    other: { title: "その他" },
  },
});

export type LearnedMove = {
  key: string;
  name: string;
  label: string;
  method: LearnMethodGroup;
  /** Level for level-up moves (0 = learned on evolution). */
  level: number;
  machine: string | null;
  info: MoveInfo | null;
  /** Type/power/accuracy/PP as they were in the selected game. */
  stats: MoveStatsInGame | null;
  damageClass: DamageClass;
  effect: string | null;
};

export type MoveSection = {
  id: LearnMethodGroup;
  moves: LearnedMove[];
};

export function getLearnMethodGroup(method: string): LearnMethodGroup {
  return METHOD_GROUPS[method] ?? "other";
}

/** TM/HM/TR label in the selected game (falls back to its DLC). */
export function getMachineLabel(info: MoveInfo, game: GameOption): string | null {
  return (
    info.machines[game.id] ??
    game.members.map((member) => info.machines[member]).find(Boolean) ??
    null
  );
}

/**
 * Every (move, method, level) the Pokémon has in the selected game. A move can
 * appear in several sections, e.g. learned by level-up and by TM. `translate`
 * puts the effects in the language of the app.
 */
export function collectLearnedMoves(
  moves: readonly PokemonMove[],
  game: GameOption,
  index: MovesIndex,
  translate: (text: string | null) => string | null = (text) => text,
): LearnedMove[] {
  const members = new Set(game.members);
  const learned = new Map<string, LearnedMove>();

  for (const entry of moves) {
    const info = index.moves.get(entry.move.name) ?? null;
    for (const detail of entry.version_group_details) {
      if (!members.has(detail.version_group.name)) continue;

      const method = getLearnMethodGroup(detail.move_learn_method.name);
      const level = method === "level-up" ? detail.level_learned_at : 0;
      const key = `${method}:${entry.move.name}:${level}`;
      if (learned.has(key)) continue;

      const stats = info ? getMoveStatsInGame(info, game.id, index) : null;
      learned.set(key, {
        key,
        name: entry.move.name,
        label: info?.label ?? titleCase(entry.move.name),
        method,
        level,
        machine: method === "machine" && info ? getMachineLabel(info, game) : null,
        info,
        stats,
        damageClass: info?.damageClass ?? "status",
        effect: info ? formatMoveEffect(translate(info.effect), stats?.effectChance ?? null) : null,
      });
    }
  }

  return [...learned.values()];
}

const MACHINE_PREFIX_ORDER: Record<string, number> = { TM: 0, HM: 1, TR: 2 };

export function machineSortKey(label: string | null): number {
  const match = label ? /^(TM|HM|TR)(\d+)$/.exec(label) : null;
  if (!match) return Number.MAX_SAFE_INTEGER;
  return MACHINE_PREFIX_ORDER[match[1]] * 10_000 + Number(match[2]);
}

function compareMoves(section: LearnMethodGroup) {
  return (a: LearnedMove, b: LearnedMove) => {
    if (section === "level-up") {
      return a.level - b.level || a.label.localeCompare(b.label);
    }
    if (section === "machine") {
      return machineSortKey(a.machine) - machineSortKey(b.machine) || a.label.localeCompare(b.label);
    }
    return a.label.localeCompare(b.label);
  };
}

export function groupLearnedMoves(moves: readonly LearnedMove[]): MoveSection[] {
  return SECTION_ORDER.map((id) => ({
    id,
    moves: moves.filter((move) => move.method === id).sort(compareMoves(id)),
  })).filter((section) => section.moves.length > 0);
}

export const DAMAGE_CLASS_LABELS = defineText<Record<DamageClass, string>>({
  en: { physical: "Physical", special: "Special", status: "Status" },
  pt: { physical: "Físico", special: "Especial", status: "Status" },
  ja: { physical: "物理", special: "特殊", status: "変化" },
});

export function formatMoveValue(value: number | null, suffix = ""): string {
  return value === null ? "—" : `${value}${suffix}`;
}
