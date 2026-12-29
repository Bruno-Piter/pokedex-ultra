import type { BoostId, ConditionId, MoveEffects } from "@/lib/data/details";
import { defineText, LANGUAGES, type Language } from "@/lib/i18n/language";

/** Good and bad for the Pokémon that gets the effect. */
export type EffectTone = "up" | "down" | "neutral";
export type EffectFact = { text: string; tone: EffectTone };

type Texts = {
  stats: Record<BoostId, string>;
  allStats: string;
  conditions: Record<ConditionId, string>;
  and: string;
  comma: string;
  colon: string;
  target: string;
  ally: string;
  chance: (percent: number) => string;
  hits: (times: number) => string;
  hitsBetween: (min: number, max: number) => string;
  highCrit: string;
  alwaysCrit: string;
  drain: (percent: number) => string;
  recoil: (percent: number) => string;
  heal: (percent: number) => string;
  leaves: string;
  forcesOut: string;
  ohko: string;
  faints: string;
};

const TEXT = defineText<Texts>({
  en: {
    stats: {
      atk: "Attack",
      def: "Defense",
      spa: "Special Attack",
      spd: "Special Defense",
      spe: "Speed",
      accuracy: "Accuracy",
      evasion: "Evasion",
    },
    allStats: "Every stat",
    conditions: {
      brn: "Burn",
      par: "Paralysis",
      slp: "Sleep",
      frz: "Freeze",
      psn: "Poison",
      tox: "Bad poison",
      confusion: "Confusion",
      flinch: "Flinch",
    },
    and: " and ",
    comma: ", ",
    colon: ": ",
    target: "Target",
    ally: "Ally",
    chance: (percent) => `${percent}% chance`,
    hits: (times) => `Hits ${times} times`,
    hitsBetween: (min, max) => `Hits ${min} to ${max} times`,
    highCrit: "Crits easily",
    alwaysCrit: "Always crits",
    drain: (percent) => `Heals ${percent}% of the damage`,
    recoil: (percent) => `Recoil of ${percent}% of the damage`,
    heal: (percent) => `Heals ${percent}% of max HP`,
    leaves: "User switches out",
    forcesOut: "Forces the target out",
    ohko: "Knocks out in one hit",
    faints: "User faints",
  },
  pt: {
    stats: {
      atk: "Ataque",
      def: "Defesa",
      spa: "Ataque Especial",
      spd: "Defesa Especial",
      spe: "Velocidade",
      accuracy: "Precisão",
      evasion: "Evasão",
    },
    allStats: "Todos os atributos",
    conditions: {
      brn: "Queimadura",
      par: "Paralisia",
      slp: "Sono",
      frz: "Congelamento",
      psn: "Veneno",
      tox: "Veneno grave",
      confusion: "Confusão",
      flinch: "Recuar",
    },
    and: " e ",
    comma: ", ",
    colon: ": ",
    target: "Alvo",
    ally: "Aliado",
    chance: (percent) => `${percent}% de chance`,
    hits: (times) => `Acerta ${times} vezes`,
    hitsBetween: (min, max) => `Acerta de ${min} a ${max} vezes`,
    highCrit: "Mais chance de crítico",
    alwaysCrit: "Sempre acerto crítico",
    drain: (percent) => `Recupera ${percent}% do dano`,
    recoil: (percent) => `Recuo de ${percent}% do dano`,
    heal: (percent) => `Cura ${percent}% do HP máximo`,
    leaves: "Usuário sai de campo",
    forcesOut: "Tira o alvo de campo",
    ohko: "Nocauteia em um golpe",
    faints: "Usuário desmaia",
  },
  ja: {
    stats: {
      atk: "攻撃",
      def: "防御",
      spa: "特攻",
      spd: "特防",
      spe: "素早さ",
      accuracy: "命中率",
      evasion: "回避率",
    },
    allStats: "全能力",
    conditions: {
      brn: "やけど",
      par: "まひ",
      slp: "ねむり",
      frz: "こおり",
      psn: "どく",
      tox: "もうどく",
      confusion: "こんらん",
      flinch: "ひるみ",
    },
    and: "と",
    comma: "、",
    colon: "：",
    target: "相手",
    ally: "味方",
    chance: (percent) => `${percent}%の確率`,
    hits: (times) => `${times}回攻撃`,
    hitsBetween: (min, max) => `${min}〜${max}回攻撃`,
    highCrit: "急所に当たりやすい",
    alwaysCrit: "必ず急所に当たる",
    drain: (percent) => `ダメージの${percent}%を回復`,
    recoil: (percent) => `反動：ダメージの${percent}%`,
    heal: (percent) => `最大HPの${percent}%を回復`,
    leaves: "使用者が交代",
    forcesOut: "相手を交代させる",
    ohko: "一撃必殺",
    faints: "使用者がひんしになる",
  },
});

const FIVE_STATS: readonly BoostId[] = ["atk", "def", "spa", "spd", "spe"];

/** What a stage does to a stat: +1 is 1.5×, −1 is 0.67×. Accuracy moves in thirds. */
export function stageMultiplier(stat: BoostId, stages: number): number {
  const base = stat === "accuracy" || stat === "evasion" ? 3 : 2;
  return stages >= 0 ? (base + stages) / base : base / (base - stages);
}

/** Short facts about a move: "Attack +2 · 2×", "10% chance: Burn", "Hits 2 to 5 times". */
export function describeEffects(effects: MoveEffects, language: Language): EffectFact[] {
  const t = TEXT[language];
  const multiplier = new Intl.NumberFormat(LANGUAGES[language].locale, { maximumFractionDigits: 2 });
  const withChance = (chance: number | undefined, text: string) =>
    chance ? `${t.chance(chance)}${t.colon}${text}` : text;
  const list = (names: string[]) =>
    names.length > 1 ? names.slice(0, -1).join(t.comma) + t.and + names.at(-1) : names[0];

  const facts: EffectFact[] = [];
  for (const { who, chance, stats } of effects.boosts ?? []) {
    // Stats that change by the same amount go together.
    const byStages = new Map<string, { stages: number; times: number; ids: BoostId[] }>();
    for (const [id, stages] of Object.entries(stats) as [BoostId, number][]) {
      const times = stageMultiplier(id, stages);
      const key = `${stages}|${times}`;
      const group = byStages.get(key) ?? { stages, times, ids: [] };
      byStages.set(key, { ...group, ids: [...group.ids, id] });
    }
    for (const { stages, times, ids } of byStages.values()) {
      const names = FIVE_STATS.every((id) => ids.includes(id))
        ? t.allStats
        : list(ids.map((id) => t.stats[id]));
      const amount = `${stages > 0 ? "+" : "−"}${Math.abs(stages)} · ${multiplier.format(times)}×`;
      const owner = who === "target" ? t.target + t.colon : who === "ally" ? t.ally + t.colon : "";
      facts.push({
        text: withChance(chance, `${owner}${names} ${amount}`),
        tone: stages > 0 ? "up" : "down",
      });
    }
  }
  for (const { id, chance } of effects.status ?? []) {
    facts.push({ text: withChance(chance, t.conditions[id]), tone: "neutral" });
  }

  const { hits, crit, drain, recoil, heal } = effects;
  if (Array.isArray(hits)) facts.push({ text: t.hitsBetween(...hits), tone: "neutral" });
  else if (hits) facts.push({ text: t.hits(hits), tone: "neutral" });
  if (crit) facts.push({ text: crit === "always" ? t.alwaysCrit : t.highCrit, tone: "neutral" });
  if (drain) facts.push({ text: t.drain(drain), tone: "up" });
  if (heal) facts.push({ text: t.heal(heal), tone: "up" });
  if (recoil) facts.push({ text: t.recoil(recoil), tone: "down" });
  if (effects.switch) {
    facts.push({ text: effects.switch === "user" ? t.leaves : t.forcesOut, tone: "neutral" });
  }
  if (effects.ohko) facts.push({ text: t.ohko, tone: "neutral" });
  if (effects.faints) facts.push({ text: t.faints, tone: "down" });
  return facts;
}
