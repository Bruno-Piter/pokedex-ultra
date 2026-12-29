import {
  ArrowUpDown,
  BedDouble,
  Biohazard,
  Bone,
  BrainCog,
  ChevronsUp,
  CloudRain,
  Crosshair,
  Droplets,
  Flame,
  Flower2,
  Gauge,
  Hourglass,
  Layers,
  Link2,
  MicVocal,
  Moon,
  Mountain,
  Orbit,
  Puzzle,
  Repeat2,
  Shell,
  Shield,
  ShieldCheck,
  ShieldHalf,
  Skull,
  Snowflake,
  Sparkle,
  Sparkles,
  Sprout,
  Sun,
  Target,
  Tornado,
  TriangleAlert,
  TrendingUp,
  Waves,
  Wind,
  Zap,
  ZapOff,
  type LucideIcon,
} from "lucide-react";
import type { EntryKind } from "@/features/champions/state/entry-sheet";
import type { PokemonTypeName } from "@/features/pokemon/utils/format";
import type { Localized } from "@/lib/i18n/language";

export type Effect = {
  name: Localized<string>;
  icon: LucideIcon;
  color: string;
  text: Localized<string>;
  /** How it worked in Scarlet and Violet, when Champions changed it. */
  before?: Localized<string>;
  /** Types it doesn't affect. */
  immune?: PokemonTypeName[];
  /** Moves, abilities and items that cause it or make it last longer. */
  sources?: [kind: EntryKind, id: string][];
};

export type EffectGroup = {
  id: string;
  title: Localized<string>;
  note: Localized<string>;
  effects: Effect[];
};

/** Effects named after a move, which keeps its English name in Portuguese. */
const move = (name: string, ja: string): Localized<string> => ({ en: name, pt: name, ja });

/**
 * Battle effects in our own words. The numbers were checked against the
 * Champions rules in Pokémon Showdown (data/mods/champions).
 */
export const EFFECT_GROUPS: EffectGroup[] = [
  {
    id: "status",
    title: { en: "Status conditions", pt: "Condições de status", ja: "状態異常" },
    note: {
      en: "A Pokémon can only have one at a time, and it stays after switching out.",
      pt: "Um Pokémon só pode ter uma por vez, e ela continua depois que ele sai de campo.",
      ja: "一度に1つだけかかり、交代しても治りません。",
    },
    effects: [
      {
        name: { en: "Burn", pt: "Queimadura", ja: "やけど" },
        icon: Flame,
        color: "#f4511e",
        text: {
          en: "Loses 1/16 of its HP every turn, and its physical moves deal half damage.",
          pt: "Perde 1/16 do HP a cada turno, e seus golpes físicos causam metade do dano.",
          ja: "毎ターンHPの1/16を失い、物理技のダメージが半分になります。",
        },
        immune: ["fire"],
        sources: [["move", "willowisp"], ["ability", "flamebody"], ["item", "flameorb"]],
      },
      {
        name: { en: "Paralysis", pt: "Paralisia", ja: "まひ" },
        icon: ZapOff,
        color: "#e0a100",
        text: {
          en: "Speed is cut in half, and each turn there's a 1 in 8 chance it can't move.",
          pt: "A Velocidade cai pela metade, e a cada turno há 1 chance em 8 de não conseguir agir.",
          ja: "素早さが半分になり、毎ターン1/8の確率で動けません。",
        },
        before: { en: "1 in 4 chance", pt: "1 chance em 4", ja: "1/4の確率" },
        immune: ["electric"],
        sources: [["move", "thunderwave"], ["move", "nuzzle"], ["ability", "static"]],
      },
      {
        name: { en: "Sleep", pt: "Sono", ja: "ねむり" },
        icon: BedDouble,
        color: "#7c83f5",
        text: {
          en: "Can't move. It has a 1 in 3 chance to wake up on the second turn, and always wakes up on the third.",
          pt: "Não consegue agir. Tem 1 chance em 3 de acordar no segundo turno e sempre acorda no terceiro.",
          ja: "動けません。2ターン目に1/3の確率で目を覚まし、3ターン目には必ず起きます。",
        },
        before: {
          en: "asleep for 1 to 3 turns, all equally likely",
          pt: "dormia de 1 a 3 turnos, com a mesma chance para cada um",
          ja: "1〜3ターン眠り、どの長さも同じ確率",
        },
        sources: [["move", "hypnosis"], ["move", "sleeppowder"], ["move", "yawn"]],
      },
      {
        name: { en: "Freeze", pt: "Congelamento", ja: "こおり" },
        icon: Snowflake,
        color: "#25b4d4",
        text: {
          en: "Can't move. Each turn it has a 1 in 4 chance to thaw, and it always thaws by the third. Being hit by a Fire move thaws it too.",
          pt: "Não consegue agir. A cada turno tem 1 chance em 4 de descongelar, e sempre descongela até o terceiro. Ser atingido por um golpe do tipo Fogo também descongela.",
          ja: "動けません。毎ターン1/4の確率で溶け、3ターン目までに必ず溶けます。ほのお技を受けても溶けます。",
        },
        before: {
          en: "1 in 5 chance, with no limit of turns",
          pt: "1 chance em 5, sem limite de turnos",
          ja: "1/5の確率で、ターン数の上限なし",
        },
        immune: ["ice"],
        sources: [["move", "icebeam"], ["move", "blizzard"]],
      },
      {
        name: { en: "Poison", pt: "Veneno", ja: "どく" },
        icon: Biohazard,
        color: "#a044d6",
        text: {
          en: "Loses 1/8 of its HP every turn.",
          pt: "Perde 1/8 do HP a cada turno.",
          ja: "毎ターンHPの1/8を失います。",
        },
        immune: ["poison", "steel"],
        sources: [["move", "poisonpowder"], ["ability", "poisontouch"]],
      },
      {
        name: { en: "Bad poison", pt: "Veneno grave", ja: "もうどく" },
        icon: Skull,
        color: "#8a2fc0",
        text: {
          en: "The damage grows every turn: 1/16 of its HP, then 2/16, 3/16 and so on. Switching out starts the count again.",
          pt: "O dano cresce a cada turno: 1/16 do HP, depois 2/16, 3/16 e assim por diante. Sair de campo reinicia a contagem.",
          ja: "ダメージが毎ターン増えます。HPの1/16、2/16、3/16と進み、交代すると最初に戻ります。",
        },
        immune: ["poison", "steel"],
        sources: [["move", "toxic"], ["item", "toxicorb"]],
      },
    ],
  },
  {
    id: "volatile",
    title: { en: "Temporary effects", pt: "Efeitos temporários", ja: "一時的な状態" },
    note: {
      en: "All of these end when the Pokémon switches out.",
      pt: "Todos eles acabam quando o Pokémon sai de campo.",
      ja: "どれもポケモンが交代すると消えます。",
    },
    effects: [
      {
        name: { en: "Confusion", pt: "Confusão", ja: "こんらん" },
        icon: Orbit,
        color: "#f43f7d",
        text: {
          en: "For 1 to 4 turns there's a 1 in 3 chance it hits itself instead of using its move.",
          pt: "Por 1 a 4 turnos, há 1 chance em 3 de ele acertar a si mesmo em vez de usar o golpe.",
          ja: "1〜4ターンの間、1/3の確率で技が出ず、自分を攻撃します。",
        },
        sources: [["move", "confuseray"], ["move", "swagger"], ["item", "lumberry"]],
      },
      {
        name: { en: "Flinch", pt: "Recuar", ja: "ひるみ" },
        icon: TriangleAlert,
        color: "#e8590c",
        text: {
          en: "Loses its move this turn. It only works on Pokémon that haven't moved yet.",
          pt: "Perde o golpe deste turno. Só funciona em Pokémon que ainda não agiram.",
          ja: "そのターンは技を出せません。まだ動いていないポケモンにだけ効きます。",
        },
        sources: [["move", "fakeout"], ["move", "rockslide"], ["ability", "innerfocus"]],
      },
      {
        name: { en: "Bound", pt: "Preso", ja: "バインド" },
        icon: Link2,
        color: "#b9722d",
        text: {
          en: "Can't switch out for 4 or 5 turns and loses 1/8 of its HP each turn. Ghost types can still switch.",
          pt: "Não pode sair de campo por 4 ou 5 turnos e perde 1/8 do HP a cada turno. O tipo Fantasma ainda pode sair.",
          ja: "4〜5ターン交代できず、毎ターンHPの1/8を失います。ゴーストタイプは交代できます。",
        },
        sources: [["move", "firespin"], ["move", "whirlpool"], ["item", "bindingband"]],
      },
      {
        name: move("Leech Seed", "やどりぎのタネ"),
        icon: Sprout,
        color: "#2fa84a",
        text: {
          en: "Loses 1/8 of its HP every turn, and the opponent that planted the seed heals the same amount.",
          pt: "Perde 1/8 do HP a cada turno, e o oponente que plantou a semente recupera a mesma quantia.",
          ja: "毎ターンHPの1/8を失い、タネを植えた相手が同じ分だけ回復します。",
        },
        immune: ["grass"],
        sources: [["move", "leechseed"]],
      },
      {
        name: move("Salt Cure", "しおづけ"),
        icon: Sparkle,
        color: "#a58b50",
        text: {
          en: "Loses 1/16 of its HP every turn, or 1/8 if it's a Water or Steel type.",
          pt: "Perde 1/16 do HP a cada turno, ou 1/8 se for do tipo Água ou Aço.",
          ja: "毎ターンHPの1/16を失います。みずタイプとはがねタイプは1/8です。",
        },
        before: {
          en: "1/8, or 1/4 for Water and Steel types",
          pt: "1/8, ou 1/4 para os tipos Água e Aço",
          ja: "1/8、みずタイプとはがねタイプは1/4",
        },
        sources: [["move", "saltcure"]],
      },
      {
        name: move("Taunt", "ちょうはつ"),
        icon: MicVocal,
        color: "#d0384a",
        text: {
          en: "Can only use attacking moves for 3 turns.",
          pt: "Só pode usar golpes de ataque por 3 turnos.",
          ja: "3ターンの間、攻撃技しか使えません。",
        },
        sources: [["move", "taunt"], ["item", "mentalherb"]],
      },
      {
        name: move("Encore", "アンコール"),
        icon: Repeat2,
        color: "#d6339c",
        text: {
          en: "Has to repeat its last move for 3 turns.",
          pt: "Precisa repetir o último golpe por 3 turnos.",
          ja: "3ターンの間、最後に使った技をくり返します。",
        },
        sources: [["move", "encore"], ["item", "mentalherb"]],
      },
      {
        name: move("Disable", "かなしばり"),
        icon: Hourglass,
        color: "#6d7a8c",
        text: {
          en: "Can't use its last move for 4 turns.",
          pt: "Não pode usar o último golpe por 4 turnos.",
          ja: "4ターンの間、最後に使った技が使えません。",
        },
        sources: [["move", "disable"], ["item", "mentalherb"]],
      },
      {
        name: { en: "Drowsy", pt: "Sonolência", ja: "ねむけ" },
        icon: Moon,
        color: "#6d4fb3",
        text: {
          en: "Falls asleep at the end of the next turn, unless it switches out first.",
          pt: "Adormece no fim do próximo turno, a menos que saia de campo antes.",
          ja: "次のターンの終わりに眠ります。その前に交代すれば防げます。",
        },
        sources: [["move", "yawn"]],
      },
      {
        name: move("Perish Song", "ほろびのうた"),
        icon: BrainCog,
        color: "#5a4b63",
        text: {
          en: "Everyone on the field who heard it faints after 3 turns, the singer included.",
          pt: "Todos em campo que ouviram a música desmaiam depois de 3 turnos, inclusive quem cantou.",
          ja: "歌を聞いたポケモンは、歌った本人も含めて3ターン後にひんしになります。",
        },
        sources: [["move", "perishsong"]],
      },
      {
        name: move("Substitute", "みがわり"),
        icon: Puzzle,
        color: "#1f86f2",
        text: {
          en: "Gives up 1/4 of its HP to put a decoy in front of it. The decoy takes the hits and stops most status moves.",
          pt: "Gasta 1/4 do HP para colocar um boneco à sua frente. O boneco recebe os ataques e barra a maioria dos golpes de status.",
          ja: "HPの1/4を使って身代わりを出します。身代わりが攻撃を受け、ほとんどの変化技を防ぎます。",
        },
        sources: [["move", "substitute"]],
      },
    ],
  },
  {
    id: "weather",
    title: { en: "Weather", pt: "Clima", ja: "天気" },
    note: {
      en: "Lasts 5 turns, or 8 with the matching rock. A new weather replaces the old one.",
      pt: "Dura 5 turnos, ou 8 com a rocha correspondente. Um clima novo substitui o anterior.",
      ja: "5ターン続き、対応する岩を持つと8ターンになります。新しい天気は前の天気と入れ替わります。",
    },
    effects: [
      {
        name: { en: "Sun", pt: "Sol", ja: "晴れ" },
        icon: Sun,
        color: "#f59e0b",
        text: {
          en: "Fire moves deal 50% more damage and Water moves half. Nobody can be frozen, and Solar Beam needs no charging.",
          pt: "Golpes do tipo Fogo causam 50% mais dano e os do tipo Água, metade. Ninguém pode ser congelado, e Solar Beam não precisa carregar.",
          ja: "ほのお技のダメージが50%増え、みず技は半分になります。こおり状態にならず、ソーラービームをためずに撃てます。",
        },
        sources: [["ability", "drought"], ["move", "sunnyday"], ["item", "heatrock"]],
      },
      {
        name: { en: "Rain", pt: "Chuva", ja: "雨" },
        icon: CloudRain,
        color: "#2f7ff5",
        text: {
          en: "Water moves deal 50% more damage and Fire moves half. Thunder and Hurricane never miss.",
          pt: "Golpes do tipo Água causam 50% mais dano e os do tipo Fogo, metade. Thunder e Hurricane nunca erram.",
          ja: "みず技のダメージが50%増え、ほのお技は半分になります。かみなりとぼうふうが必ず当たります。",
        },
        sources: [["ability", "drizzle"], ["move", "raindance"], ["item", "damprock"]],
      },
      {
        name: { en: "Sandstorm", pt: "Tempestade de areia", ja: "砂嵐" },
        icon: Tornado,
        color: "#b08a3e",
        text: {
          en: "Everyone else loses 1/16 of their HP every turn. Rock types also get 50% more Special Defense.",
          pt: "Todos os outros perdem 1/16 do HP a cada turno. O tipo Pedra também ganha 50% de Defesa Especial.",
          ja: "いわ、じめん、はがね以外は毎ターンHPの1/16を失います。いわタイプは特防が50%上がります。",
        },
        immune: ["rock", "ground", "steel"],
        sources: [["ability", "sandstream"], ["move", "sandstorm"], ["item", "smoothrock"]],
      },
      {
        name: { en: "Snow", pt: "Neve", ja: "雪" },
        icon: Snowflake,
        color: "#25b4d4",
        text: {
          en: "Ice types get 50% more Defense. Blizzard never misses, and Aurora Veil can be used.",
          pt: "O tipo Gelo ganha 50% de Defesa. Blizzard nunca erra, e Aurora Veil pode ser usado.",
          ja: "こおりタイプの防御が50%上がります。ふぶきが必ず当たり、オーロラベールが使えます。",
        },
        sources: [["ability", "snowwarning"], ["move", "snowscape"], ["item", "icyrock"]],
      },
    ],
  },
  {
    id: "terrain",
    title: { en: "Terrain", pt: "Terreno", ja: "フィールド" },
    note: {
      en: "Lasts 5 turns, or 8 with a Terrain Extender. It only touches Pokémon on the ground: Flying types, Levitate and Air Balloon are left out.",
      pt: "Dura 5 turnos, ou 8 com o Terrain Extender. Só afeta Pokémon no chão: ficam de fora o tipo Voador, Levitate e Air Balloon.",
      ja: "5ターン続き、グランドコートがあると8ターンになります。地面にいるポケモンにだけ効き、ひこうタイプ、ふゆう、ふうせんには効きません。",
    },
    effects: [
      {
        name: move("Electric Terrain", "エレキフィールド"),
        icon: Zap,
        color: "#e0a100",
        text: {
          en: "Electric moves deal 30% more damage, and nobody can fall asleep.",
          pt: "Golpes do tipo Elétrico causam 30% mais dano, e ninguém consegue adormecer.",
          ja: "でんき技のダメージが30%増え、誰も眠りません。",
        },
        sources: [
          ["ability", "electricsurge"],
          ["move", "electricterrain"],
          ["item", "terrainextender"],
        ],
      },
      {
        name: move("Grassy Terrain", "グラスフィールド"),
        icon: Flower2,
        color: "#2fa84a",
        text: {
          en: "Grass moves deal 30% more damage, everyone heals 1/16 of their HP per turn, and Earthquake and Bulldoze deal half damage.",
          pt: "Golpes do tipo Planta causam 30% mais dano, todos recuperam 1/16 do HP por turno, e Earthquake e Bulldoze causam metade do dano.",
          ja: "くさ技のダメージが30%増え、全員が毎ターンHPの1/16を回復します。じしんとじならしのダメージは半分になります。",
        },
        sources: [
          ["ability", "grassysurge"],
          ["move", "grassyterrain"],
          ["item", "terrainextender"],
        ],
      },
      {
        name: move("Psychic Terrain", "サイコフィールド"),
        icon: Sparkles,
        color: "#f43f7d",
        text: {
          en: "Psychic moves deal 30% more damage, and priority moves from opponents fail.",
          pt: "Golpes do tipo Psíquico causam 30% mais dano, e os golpes com prioridade dos oponentes falham.",
          ja: "エスパー技のダメージが30%増え、相手の先制技が失敗します。",
        },
        sources: [
          ["ability", "psychicsurge"],
          ["move", "psychicterrain"],
          ["item", "terrainextender"],
        ],
      },
      {
        name: move("Misty Terrain", "ミストフィールド"),
        icon: Waves,
        color: "#e85ccb",
        text: {
          en: "Dragon moves deal half damage, and nobody can get a new status condition or be confused.",
          pt: "Golpes do tipo Dragão causam metade do dano, e ninguém pode receber uma nova condição de status nem ficar confuso.",
          ja: "ドラゴン技のダメージが半分になり、新しく状態異常やこんらんになりません。",
        },
        sources: [["move", "mistyterrain"], ["item", "terrainextender"]],
      },
    ],
  },
  {
    id: "field",
    title: { en: "Speed control and screens", pt: "Controle de velocidade e telas", ja: "素早さと壁" },
    note: {
      en: "They stay on the field even when Pokémon switch.",
      pt: "Continuam em campo mesmo quando os Pokémon trocam.",
      ja: "ポケモンが交代しても場に残ります。",
    },
    effects: [
      {
        name: move("Tailwind", "おいかぜ"),
        icon: Wind,
        color: "#7296f5",
        text: {
          en: "Doubles the Speed of your whole team for 4 turns, counting the one it's used on.",
          pt: "Dobra a Velocidade de todo o seu time por 4 turnos, contando aquele em que é usado.",
          ja: "使ったターンを含めて4ターン、味方全員の素早さが2倍になります。",
        },
        sources: [["move", "tailwind"]],
      },
      {
        name: move("Trick Room", "トリックルーム"),
        icon: ArrowUpDown,
        color: "#d6339c",
        text: {
          en: "For 5 turns the slowest Pokémon move first. Using it again ends it early. Priority moves still go first.",
          pt: "Por 5 turnos, os Pokémon mais lentos agem primeiro. Usar de novo encerra o efeito. Golpes com prioridade continuam vindo antes.",
          ja: "5ターンの間、遅いポケモンから先に動きます。もう一度使うと終わります。先制技は変わらず先に出ます。",
        },
        sources: [["move", "trickroom"]],
      },
      {
        name: { en: "Reflect and Light Screen", pt: "Reflect e Light Screen", ja: "リフレクターとひかりのかべ" },
        icon: ShieldHalf,
        color: "#0b91a8",
        text: {
          en: "Reflect weakens physical moves and Light Screen special ones: by half in Singles and by a third in Doubles. They last 5 turns and critical hits ignore them.",
          pt: "Reflect enfraquece golpes físicos e Light Screen, os especiais: pela metade em Singles e em um terço em Doubles. Duram 5 turnos, e acertos críticos os ignoram.",
          ja: "リフレクターは物理技、ひかりのかべは特殊技のダメージを、シングルでは半分、ダブルでは1/3減らします。5ターン続き、急所には効きません。",
        },
        sources: [["move", "reflect"], ["move", "lightscreen"], ["item", "lightclay"]],
      },
      {
        name: move("Aurora Veil", "オーロラベール"),
        icon: Layers,
        color: "#25b4d4",
        text: {
          en: "Does the work of Reflect and Light Screen at once, but it can only be used in snow.",
          pt: "Faz o trabalho de Reflect e Light Screen ao mesmo tempo, mas só pode ser usado na neve.",
          ja: "リフレクターとひかりのかべを同時に張る技です。雪のときだけ使えます。",
        },
        sources: [["move", "auroraveil"], ["item", "lightclay"]],
      },
      {
        name: move("Safeguard", "しんぴのまもり"),
        icon: ShieldCheck,
        color: "#0c9a62",
        text: {
          en: "Keeps your team safe from status conditions and confusion for 5 turns.",
          pt: "Protege o seu time de condições de status e confusão por 5 turnos.",
          ja: "5ターンの間、味方を状態異常とこんらんから守ります。",
        },
        sources: [["move", "safeguard"]],
      },
      {
        name: move("Gravity", "じゅうりょく"),
        icon: Gauge,
        color: "#8250f0",
        text: {
          en: "For 5 turns nobody is in the air, so Ground moves hit everyone. Accuracy goes up by two thirds.",
          pt: "Por 5 turnos ninguém fica no ar, então golpes do tipo Terrestre acertam todos. A precisão aumenta em dois terços.",
          ja: "5ターンの間、誰も宙に浮けず、じめん技が全員に当たります。命中率は2/3上がります。",
        },
        sources: [["move", "gravity"]],
      },
    ],
  },
  {
    id: "hazards",
    title: { en: "Entry hazards", pt: "Armadilhas de entrada", ja: "設置技" },
    note: {
      en: "They hit Pokémon that switch in, until Rapid Spin, Defog or Tidy Up clears them.",
      pt: "Atingem os Pokémon que entram em campo, até serem removidas por Rapid Spin, Defog ou Tidy Up.",
      ja: "場に出てきたポケモンに効きます。こうそくスピン、きりばらい、おかたづけで消えます。",
    },
    effects: [
      {
        name: move("Stealth Rock", "ステルスロック"),
        icon: Mountain,
        color: "#a58b50",
        text: {
          en: "Takes 1/8 of the HP, more or less depending on how weak the Pokémon is to Rock: from 1/32 to half.",
          pt: "Tira 1/8 do HP, mais ou menos conforme a fraqueza do Pokémon ao tipo Pedra: de 1/32 até metade.",
          ja: "HPの1/8を失います。いわ技への弱さによって、1/32から半分まで変わります。",
        },
        sources: [["move", "stealthrock"], ["move", "stoneaxe"], ["move", "rapidspin"]],
      },
      {
        name: move("Spikes", "まきびし"),
        icon: Bone,
        color: "#b9722d",
        text: {
          en: "Pokémon on the ground lose 1/8 of their HP, 1/6 with two layers or 1/4 with three.",
          pt: "Pokémon no chão perdem 1/8 do HP, 1/6 com duas camadas ou 1/4 com três.",
          ja: "地面にいるポケモンがHPの1/8を失います。2回重ねると1/6、3回で1/4です。",
        },
        immune: ["flying"],
        sources: [["move", "spikes"], ["move", "ceaselessedge"], ["move", "defog"]],
      },
      {
        name: move("Toxic Spikes", "どくびし"),
        icon: Droplets,
        color: "#a044d6",
        text: {
          en: "Poisons Pokémon on the ground, badly with two layers. A Poison type on the ground removes them by switching in.",
          pt: "Envenena Pokémon no chão, gravemente com duas camadas. Um Pokémon do tipo Venenoso no chão remove as camadas ao entrar em campo.",
          ja: "地面にいるポケモンをどくにします。2回重ねるともうどくです。地面にいるどくタイプが場に出ると消えます。",
        },
        immune: ["flying", "steel", "poison"],
        sources: [["move", "toxicspikes"], ["ability", "toxicdebris"], ["move", "tidyup"]],
      },
      {
        name: move("Sticky Web", "ねばねばネット"),
        icon: Shell,
        color: "#8aa80f",
        text: {
          en: "Lowers the Speed of Pokémon on the ground by one stage.",
          pt: "Reduz em um estágio a Velocidade dos Pokémon no chão.",
          ja: "地面にいるポケモンの素早さを1段階下げます。",
        },
        immune: ["flying"],
        sources: [["move", "stickyweb"]],
      },
    ],
  },
  {
    id: "rules",
    title: { en: "Battle basics", pt: "Básico da batalha", ja: "対戦の基本" },
    note: {
      en: "The rules behind every turn.",
      pt: "As regras por trás de cada turno.",
      ja: "どのターンにも関わるルール。",
    },
    effects: [
      {
        name: { en: "Mega Evolution", pt: "Megaevolução", ja: "メガシンカ" },
        icon: Sparkles,
        color: "#d98a00",
        text: {
          en: "Once per battle, a Pokémon holding its Mega Stone can evolve before it moves. Its new Speed already counts that turn.",
          pt: "Uma vez por batalha, um Pokémon que segura sua Mega Stone pode evoluir antes de agir. A nova Velocidade já vale naquele turno.",
          ja: "メガストーンを持ったポケモンは、1回の対戦で1度だけ、動く前にメガシンカできます。そのターンから新しい素早さで動きます。",
        },
      },
      {
        name: { en: "Same-type bonus", pt: "Bônus de mesmo tipo", ja: "タイプ一致" },
        icon: TrendingUp,
        color: "#0c9a62",
        text: {
          en: "Moves of one of the user's own types deal 50% more damage.",
          pt: "Golpes de um dos tipos do próprio usuário causam 50% mais dano.",
          ja: "自分と同じタイプの技は、ダメージが50%増えます。",
        },
      },
      {
        name: { en: "Critical hits", pt: "Acertos críticos", ja: "急所" },
        icon: Crosshair,
        color: "#d0384a",
        text: {
          en: "1 in 24 moves, or 1 in 8 for moves that crit easily. They deal 50% more damage and ignore the target's defense boosts.",
          pt: "1 em cada 24 golpes, ou 1 em cada 8 para golpes com mais chance de crítico. Causam 50% mais dano e ignoram os aumentos de defesa do alvo.",
          ja: "1/24の確率で当たり、急所に当たりやすい技は1/8です。ダメージが50%増え、相手の防御の上昇を無視します。",
        },
        sources: [["item", "scopelens"]],
      },
      {
        name: { en: "Spread moves", pt: "Golpes em área", ja: "全体技" },
        icon: Target,
        color: "#e8590c",
        text: {
          en: "In Doubles, a move with more than one target deals 25% less damage to each of them.",
          pt: "Em Doubles, um golpe com mais de um alvo causa 25% menos dano em cada um deles.",
          ja: "ダブルでは、相手が2匹以上いる技のダメージがそれぞれ25%減ります。",
        },
        sources: [["move", "rockslide"], ["move", "wideguard"]],
      },
      {
        name: { en: "Stat stages", pt: "Estágios de atributo", ja: "能力ランク" },
        icon: ChevronsUp,
        color: "#1f86f2",
        text: {
          en: "Boosts go up to +6 and drops down to −6. +1 is 1.5×, +2 is 2× and +6 is 4×; −1 is 0.67× and −2 is 0.5×. Switching out resets them.",
          pt: "Aumentos vão até +6 e reduções até −6. +1 é 1,5×, +2 é 2× e +6 é 4×; −1 é 0,67× e −2 é 0,5×. Sair de campo zera tudo.",
          ja: "上昇は+6まで、下降は−6までです。+1は1.5倍、+2は2倍、+6は4倍、−1は0.67倍、−2は0.5倍。交代すると元に戻ります。",
        },
        sources: [["move", "swordsdance"], ["ability", "intimidate"], ["item", "whiteherb"]],
      },
      {
        name: move("Protect", "まもる"),
        icon: Shield,
        color: "#2fa84a",
        text: {
          en: "Blocks almost any move for one turn. Used twice in a row, it only works 1 in 3 times.",
          pt: "Bloqueia quase qualquer golpe por um turno. Usado duas vezes seguidas, só funciona 1 em cada 3 vezes.",
          ja: "ほとんどの技を1ターン防ぎます。続けて使うと、成功するのは3回に1回です。",
        },
        sources: [["move", "protect"], ["move", "detect"], ["move", "spikyshield"]],
      },
    ],
  },
];
