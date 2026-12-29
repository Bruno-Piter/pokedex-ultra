import type { EvolutionDetail } from "@/features/pokemon/types";
import { getRegionName, titleCase } from "@/features/pokemon/utils/format";
import { TYPE_NAMES } from "@/features/pokemon/utils/type-names";
import { getFormat } from "@/lib/i18n/format";
import { defineText, type Language } from "@/lib/i18n/language";

/** How an evolution is written: names of what it takes, and the language. */
export type EvolutionLabels = {
  /** English when missing. */
  language?: Language;
  /** Move slug → official name ("dragon-cheer" → "Dragon Cheer"). */
  move?: (slug: string) => string;
  /** Pokémon/species slug → display name. */
  pokemon?: (slug: string) => string;
  /** Items and places by slug, in languages that have their own names for them. */
  names?: Record<string, string | undefined>;
};

const ITEM_NAMES: Record<string, string> = {
  "kings-rock": "King's Rock",
  "dubious-disc": "Dubious Disc",
  "black-augurite": "Black Augurite",
  "peat-block": "Peat Block",
  "auspicious-armor": "Auspicious Armor",
  "malicious-armor": "Malicious Armor",
};

const TEXT = defineText({
  en: {
    triggers: {
      shed: "Level up with an empty party slot",
      spin: "Spin around holding a Sweet",
      "tower-of-darkness": "Train in the Tower of Darkness",
      "tower-of-waters": "Train in the Tower of Waters",
      "three-critical-hits": "Land 3 critical hits in one battle",
      "take-damage": "Lose HP, then pass under the stone arch",
      "recoil-damage": "Take recoil damage",
      "three-defeated-bisharp": "Defeat 3 Bisharp leaders",
      "gimmighoul-coins": "Collect 999 Gimmighoul Coins",
      other: "Special condition",
    } as Record<string, string>,
    times: { day: "Daytime" } as Record<string, string>,
    styles: { agile: "Agile", strong: "Strong" },
    level: "Lv.",
    levelUp: "Level up",
    use: (name: string) => `Use ${name}`,
    anItem: "an item",
    aMove: "a move",
    trade: "Trade",
    tradeFor: (pokemon: string) => `Trade for ${pokemon}`,
    useInStyle: (move: string, style: string) => `Use ${move} in ${style} Style`,
    styleMove: (style: string) => `${style} Style move`,
    takeRecoil: (damage: number) => `Take ${damage}+ recoil damage`,
    loseHp: (damage: number) => `Lose ${damage}+ HP, then pass under the stone arch`,
    holding: (item: string) => `Holding ${item}`,
    withItem: (item: string) => `With ${item}`,
    knows: (move: string) => `Knows ${move}`,
    knowsType: (type: string) => `Knows a ${type} move`,
    friendship: "High Friendship",
    affection: "High Affection",
    beauty: "High Beauty",
    female: "Female",
    male: "Male",
    specialRock: "Near a special rock",
    at: (place: string) => `At ${place}`,
    raining: "While raining",
    inParty: (pokemon: string) => `With ${pokemon} in party`,
    typeInParty: (type: string) => `With a ${type}-type in party`,
    attack: "Attack",
    defense: "Defense",
    upsideDown: "Hold the console upside down",
    walk: (steps: string) => `Walk ${steps} steps`,
    unionCircle: "In a Union Circle",
    inRegion: (region: string) => `In ${region}`,
  },
  pt: {
    triggers: {
      shed: "Subir de nível com uma vaga na equipe",
      spin: "Girar segurando um Sweet",
      "tower-of-darkness": "Treinar na Tower of Darkness",
      "tower-of-waters": "Treinar na Tower of Waters",
      "three-critical-hits": "Dar 3 acertos críticos em uma batalha",
      "take-damage": "Perder HP e passar sob o arco de pedra",
      "recoil-damage": "Sofrer dano de recuo",
      "three-defeated-bisharp": "Derrotar 3 Bisharp líderes",
      "gimmighoul-coins": "Juntar 999 Gimmighoul Coins",
      other: "Condição especial",
    },
    times: {
      day: "De dia",
      night: "À noite",
      dusk: "Ao entardecer",
      "full-moon": "Na lua cheia",
    },
    styles: { agile: "Agile", strong: "Strong" },
    level: "Nv.",
    levelUp: "Subir de nível",
    use: (name) => `Usar ${name}`,
    anItem: "um item",
    aMove: "um golpe",
    trade: "Troca",
    tradeFor: (pokemon) => `Troca por ${pokemon}`,
    useInStyle: (move, style) => `Usar ${move} em ${style} Style`,
    styleMove: (style) => `Golpe em ${style} Style`,
    takeRecoil: (damage) => `Sofrer ${damage}+ de dano de recuo`,
    loseHp: (damage) => `Perder ${damage}+ de HP e passar sob o arco de pedra`,
    holding: (item) => `Segurando ${item}`,
    withItem: (item) => `Com ${item}`,
    knows: (move) => `Sabendo ${move}`,
    knowsType: (type) => `Sabendo um golpe do tipo ${type}`,
    friendship: "Amizade alta",
    affection: "Afeição alta",
    beauty: "Beleza alta",
    female: "Fêmea",
    male: "Macho",
    specialRock: "Perto de uma pedra especial",
    at: (place) => `Em ${place}`,
    raining: "Na chuva",
    inParty: (pokemon) => `Com ${pokemon} na equipe`,
    typeInParty: (type) => `Com um tipo ${type} na equipe`,
    attack: "Ataque",
    defense: "Defesa",
    upsideDown: "Com o console de cabeça para baixo",
    walk: (steps) => `Andar ${steps} passos`,
    unionCircle: "Em um Union Circle",
    inRegion: (region) => `Em ${region}`,
  },
  ja: {
    triggers: {
      shed: "手持ちに空きがある状態でレベルアップ",
      spin: "アメざいくを持たせて回る",
      "tower-of-darkness": "悪の塔で修行する",
      "tower-of-waters": "水の塔で修行する",
      "three-critical-hits": "1回の戦闘で急所に3回当てる",
      "take-damage": "HPを減らして石のアーチをくぐる",
      "recoil-damage": "反動のダメージを受ける",
      "three-defeated-bisharp": "群れを率いるキリキザンを3匹倒す",
      "gimmighoul-coins": "コレクレーのコインを999枚集める",
      other: "特別な条件",
    },
    times: {
      day: "昼",
      night: "夜",
      dusk: "夕方",
      "full-moon": "満月の夜",
    },
    styles: { agile: "早業", strong: "力業" },
    level: "Lv.",
    levelUp: "レベルアップ",
    use: (name) => `${name}を使う`,
    anItem: "道具",
    aMove: "技",
    trade: "通信交換",
    tradeFor: (pokemon) => `${pokemon}と通信交換`,
    useInStyle: (move, style) => `${move}を${style}で使う`,
    styleMove: (style) => `${style}の技`,
    takeRecoil: (damage) => `反動のダメージを${damage}以上受ける`,
    loseHp: (damage) => `HPを${damage}以上減らして石のアーチをくぐる`,
    holding: (item) => `${item}を持たせる`,
    withItem: (item) => `${item}を持っている`,
    knows: (move) => `${move}を覚えている`,
    knowsType: (type) => `${type}タイプの技を覚えている`,
    friendship: "よくなついている",
    affection: "とても仲良し",
    beauty: "美しさが高い",
    female: "メス",
    male: "オス",
    specialRock: "特別な岩の近く",
    at: (place) => `場所：${place}`,
    raining: "雨のとき",
    inParty: (pokemon) => `手持ちに${pokemon}がいる`,
    typeInParty: (type) => `手持ちに${type}タイプがいる`,
    attack: "攻撃",
    defense: "防御",
    upsideDown: "本体を逆さに持つ",
    walk: (steps) => `${steps}歩一緒に歩く`,
    unionCircle: "ユニオンサークル中",
    inRegion: (region) => `地方：${region}`,
  },
});

/** One evolution method as a compact label, e.g. "Level up · High Friendship · Night". */
export function formatEvolutionDetail(
  detail: EvolutionDetail,
  labels: EvolutionLabels = {},
): string {
  const { language = "en" } = labels;
  const t = TEXT[language];
  const move = (slug: string) => labels.move?.(slug) ?? titleCase(slug);
  const pokemon = (slug: string) => labels.pokemon?.(slug) ?? titleCase(slug);
  const type = (slug: string) => TYPE_NAMES[language][slug] ?? titleCase(slug);
  const name = (slug: string) => labels.names?.[slug] ?? ITEM_NAMES[slug] ?? titleCase(slug);
  const trigger = detail.trigger?.name ?? "level-up";
  const parts: string[] = [];

  switch (trigger) {
    case "level-up":
      parts.push(detail.min_level ? `${t.level} ${detail.min_level}` : t.levelUp);
      break;
    case "use-item":
      parts.push(t.use(detail.item ? name(detail.item.name) : t.anItem));
      break;
    case "trade":
      parts.push(
        detail.trade_species ? t.tradeFor(pokemon(detail.trade_species.name)) : t.trade,
      );
      break;
    case "use-move": {
      const used = t.use(detail.used_move ? move(detail.used_move.name) : t.aMove);
      parts.push(detail.min_move_count ? `${used} ${detail.min_move_count}×` : used);
      break;
    }
    case "agile-style-move":
    case "strong-style-move": {
      const style = t.styles[trigger === "agile-style-move" ? "agile" : "strong"];
      const slug = detail.used_move?.name ?? detail.known_move?.name;
      const count = detail.min_move_count ? ` ${detail.min_move_count}×` : "";
      parts.push(slug ? `${t.useInStyle(move(slug), style)}${count}` : t.styleMove(style));
      break;
    }
    case "recoil-damage":
    case "take-damage":
      parts.push(
        detail.min_damage_taken
          ? trigger === "recoil-damage"
            ? t.takeRecoil(detail.min_damage_taken)
            : t.loseHp(detail.min_damage_taken)
          : t.triggers[trigger],
      );
      break;
    default:
      parts.push(t.triggers[trigger] ?? titleCase(trigger));
  }

  if (trigger !== "level-up" && detail.min_level) parts.push(`${t.level} ${detail.min_level}+`);
  if (detail.held_item) parts.push(t.holding(name(detail.held_item.name)));
  if (detail.item && trigger !== "use-item") parts.push(t.withItem(name(detail.item.name)));
  if (detail.known_move && !trigger.endsWith("style-move")) {
    parts.push(t.knows(move(detail.known_move.name)));
  }
  if (detail.known_move_type) {
    parts.push(t.knowsType(type(detail.known_move_type.name)));
  }
  if (detail.min_happiness) parts.push(t.friendship);
  if (detail.min_affection) parts.push(t.affection);
  if (detail.min_beauty) parts.push(t.beauty);
  if (detail.time_of_day) parts.push(t.times[detail.time_of_day] ?? titleCase(detail.time_of_day));
  if (detail.gender === 1) parts.push(t.female);
  if (detail.gender === 2) parts.push(t.male);
  if (detail.near_special_rock) parts.push(t.specialRock);
  else if (detail.location) parts.push(t.at(name(detail.location.name)));
  if (detail.needs_overworld_rain) parts.push(t.raining);
  if (detail.party_species) parts.push(t.inParty(pokemon(detail.party_species.name)));
  if (detail.party_type) parts.push(t.typeInParty(type(detail.party_type.name)));
  if (detail.relative_physical_stats === 1) parts.push(`${t.attack} > ${t.defense}`);
  if (detail.relative_physical_stats === -1) parts.push(`${t.attack} < ${t.defense}`);
  if (detail.relative_physical_stats === 0) parts.push(`${t.attack} = ${t.defense}`);
  if (detail.turn_upside_down) parts.push(t.upsideDown);
  if (detail.min_steps) parts.push(t.walk(getFormat(language).number(detail.min_steps)));
  if (detail.needs_multiplayer) parts.push(t.unionCircle);
  if (detail.region) parts.push(t.inRegion(getRegionName(titleCase(detail.region.name), language)));

  return parts.join(" · ");
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

export type EvolutionConditions = {
  /** Current methods (PokéAPI `is_default`). */
  labels: string[];
  /** Methods from other games that differ from the current ones. */
  alternatives: string[];
};

export function formatEvolutionConditions(
  current: EvolutionDetail[],
  others: EvolutionDetail[] = [],
  labels: EvolutionLabels = {},
): EvolutionConditions {
  const methods = unique(current.map((detail) => formatEvolutionDetail(detail, labels)));
  const alternatives = unique(
    others.map((detail) => formatEvolutionDetail(detail, labels)),
  ).filter((label) => !methods.includes(label));
  return { labels: methods, alternatives };
}

/** Details describing the current method (falls back to all of them). */
export function getCurrentEvolutionDetails(details: EvolutionDetail[]): EvolutionDetail[] {
  const flagged = details.filter((detail) => detail.is_default);
  return flagged.length > 0 ? flagged : details;
}

export function getEvolutionLabel(details: EvolutionDetail[], labels?: EvolutionLabels): string {
  const current = getCurrentEvolutionDetails(details);
  return current.length > 0 ? formatEvolutionDetail(current[0], labels) : "";
}
