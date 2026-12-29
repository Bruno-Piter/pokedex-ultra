import { getNature } from "@/features/champions/utils/stats";
import type { StatName } from "@/features/pokemon/types";
import { STAT_SHORT_LABELS } from "@/features/pokemon/utils/stats-calculator";
import type { BattleFormat } from "@/lib/data/battle-data";
import { defineText, type Language } from "@/lib/i18n/language";

/** Names of the battle formats and of the groups they are listed with. */
export const FORMAT_NAMES = defineText<Record<BattleFormat | "megas", string>>({
  en: { Doubles: "Doubles", Singles: "Singles", megas: "Megas" },
  pt: { Doubles: "Doubles", Singles: "Singles", megas: "Megas" },
  ja: { Doubles: "ダブル", Singles: "シングル", megas: "メガシンカ" },
});

/** Brazil uses the English names of the natures. */
const JAPANESE_NATURES: Record<string, string> = {
  hardy: "がんばりや",
  lonely: "さみしがり",
  brave: "ゆうかん",
  adamant: "いじっぱり",
  naughty: "やんちゃ",
  bold: "ずぶとい",
  docile: "すなお",
  relaxed: "のんき",
  impish: "わんぱく",
  lax: "のうてんき",
  timid: "おくびょう",
  hasty: "せっかち",
  serious: "まじめ",
  jolly: "ようき",
  naive: "むじゃき",
  modest: "ひかえめ",
  mild: "おっとり",
  quiet: "れいせい",
  bashful: "てれや",
  rash: "うっかりや",
  calm: "おだやか",
  gentle: "おとなしい",
  sassy: "なまいき",
  careful: "しんちょう",
  quirky: "きまぐれ",
};

export function getNatureName(id: string, language: Language): string {
  return (language === "ja" && JAPANESE_NATURES[id]) || getNature(id).name;
}

/** "+Atk −SpA", or null for natures that change nothing. */
export function describeNature(id: string, language: Language): string | null {
  const { up, down } = getNature(id);
  const short = (stat: StatName) => STAT_SHORT_LABELS[language][stat];
  return up && down ? `+${short(up)} −${short(down)}` : null;
}
