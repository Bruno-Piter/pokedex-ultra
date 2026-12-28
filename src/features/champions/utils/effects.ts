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

/** Effects named after a move, which keeps its name in every language. */
const inBoth = (name: string): Localized<string> => ({ en: name, pt: name });

/**
 * Battle effects in our own words. The numbers were checked against the
 * Champions rules in Pokémon Showdown (data/mods/champions).
 */
export const EFFECT_GROUPS: EffectGroup[] = [
  {
    id: "status",
    title: { en: "Status conditions", pt: "Condições de status" },
    note: {
      en: "A Pokémon can only have one at a time, and it stays after switching out.",
      pt: "Um Pokémon só pode ter uma por vez, e ela continua depois que ele sai de campo.",
    },
    effects: [
      {
        name: { en: "Burn", pt: "Queimadura" },
        icon: Flame,
        color: "#f4511e",
        text: {
          en: "Loses 1/16 of its HP every turn, and its physical moves deal half damage.",
          pt: "Perde 1/16 do HP a cada turno, e seus golpes físicos causam metade do dano.",
        },
        immune: ["fire"],
        sources: [["move", "willowisp"], ["ability", "flamebody"], ["item", "flameorb"]],
      },
      {
        name: { en: "Paralysis", pt: "Paralisia" },
        icon: ZapOff,
        color: "#e0a100",
        text: {
          en: "Speed is cut in half, and each turn there's a 1 in 8 chance it can't move.",
          pt: "A Velocidade cai pela metade, e a cada turno há 1 chance em 8 de não conseguir agir.",
        },
        before: { en: "1 in 4 chance", pt: "1 chance em 4" },
        immune: ["electric"],
        sources: [["move", "thunderwave"], ["move", "nuzzle"], ["ability", "static"]],
      },
      {
        name: { en: "Sleep", pt: "Sono" },
        icon: BedDouble,
        color: "#7c83f5",
        text: {
          en: "Can't move. It has a 1 in 3 chance to wake up on the second turn, and always wakes up on the third.",
          pt: "Não consegue agir. Tem 1 chance em 3 de acordar no segundo turno e sempre acorda no terceiro.",
        },
        before: {
          en: "asleep for 1 to 3 turns, all equally likely",
          pt: "dormia de 1 a 3 turnos, com a mesma chance para cada um",
        },
        sources: [["move", "hypnosis"], ["move", "sleeppowder"], ["move", "yawn"]],
      },
      {
        name: { en: "Freeze", pt: "Congelamento" },
        icon: Snowflake,
        color: "#25b4d4",
        text: {
          en: "Can't move. Each turn it has a 1 in 4 chance to thaw, and it always thaws by the third. Being hit by a Fire move thaws it too.",
          pt: "Não consegue agir. A cada turno tem 1 chance em 4 de descongelar, e sempre descongela até o terceiro. Ser atingido por um golpe do tipo Fogo também descongela.",
        },
        before: {
          en: "1 in 5 chance, with no limit of turns",
          pt: "1 chance em 5, sem limite de turnos",
        },
        immune: ["ice"],
        sources: [["move", "icebeam"], ["move", "blizzard"]],
      },
      {
        name: { en: "Poison", pt: "Veneno" },
        icon: Biohazard,
        color: "#a044d6",
        text: { en: "Loses 1/8 of its HP every turn.", pt: "Perde 1/8 do HP a cada turno." },
        immune: ["poison", "steel"],
        sources: [["move", "poisonpowder"], ["ability", "poisontouch"]],
      },
      {
        name: { en: "Bad poison", pt: "Veneno grave" },
        icon: Skull,
        color: "#8a2fc0",
        text: {
          en: "The damage grows every turn: 1/16 of its HP, then 2/16, 3/16 and so on. Switching out starts the count again.",
          pt: "O dano cresce a cada turno: 1/16 do HP, depois 2/16, 3/16 e assim por diante. Sair de campo reinicia a contagem.",
        },
        immune: ["poison", "steel"],
        sources: [["move", "toxic"], ["item", "toxicorb"]],
      },
    ],
  },
  {
    id: "volatile",
    title: { en: "Temporary effects", pt: "Efeitos temporários" },
    note: {
      en: "All of these end when the Pokémon switches out.",
      pt: "Todos eles acabam quando o Pokémon sai de campo.",
    },
    effects: [
      {
        name: { en: "Confusion", pt: "Confusão" },
        icon: Orbit,
        color: "#f43f7d",
        text: {
          en: "For 1 to 4 turns there's a 1 in 3 chance it hits itself instead of using its move.",
          pt: "Por 1 a 4 turnos, há 1 chance em 3 de ele acertar a si mesmo em vez de usar o golpe.",
        },
        sources: [["move", "confuseray"], ["move", "swagger"], ["item", "lumberry"]],
      },
      {
        name: { en: "Flinch", pt: "Recuar" },
        icon: TriangleAlert,
        color: "#e8590c",
        text: {
          en: "Loses its move this turn. It only works on Pokémon that haven't moved yet.",
          pt: "Perde o golpe deste turno. Só funciona em Pokémon que ainda não agiram.",
        },
        sources: [["move", "fakeout"], ["move", "rockslide"], ["ability", "innerfocus"]],
      },
      {
        name: { en: "Bound", pt: "Preso" },
        icon: Link2,
        color: "#b9722d",
        text: {
          en: "Can't switch out for 4 or 5 turns and loses 1/8 of its HP each turn. Ghost types can still switch.",
          pt: "Não pode sair de campo por 4 ou 5 turnos e perde 1/8 do HP a cada turno. O tipo Fantasma ainda pode sair.",
        },
        sources: [["move", "firespin"], ["move", "whirlpool"], ["item", "bindingband"]],
      },
      {
        name: inBoth("Leech Seed"),
        icon: Sprout,
        color: "#2fa84a",
        text: {
          en: "Loses 1/8 of its HP every turn, and the opponent that planted the seed heals the same amount.",
          pt: "Perde 1/8 do HP a cada turno, e o oponente que plantou a semente recupera a mesma quantia.",
        },
        immune: ["grass"],
        sources: [["move", "leechseed"]],
      },
      {
        name: inBoth("Salt Cure"),
        icon: Sparkle,
        color: "#a58b50",
        text: {
          en: "Loses 1/16 of its HP every turn, or 1/8 if it's a Water or Steel type.",
          pt: "Perde 1/16 do HP a cada turno, ou 1/8 se for do tipo Água ou Aço.",
        },
        before: {
          en: "1/8, or 1/4 for Water and Steel types",
          pt: "1/8, ou 1/4 para os tipos Água e Aço",
        },
        sources: [["move", "saltcure"]],
      },
      {
        name: inBoth("Taunt"),
        icon: MicVocal,
        color: "#d0384a",
        text: {
          en: "Can only use attacking moves for 3 turns.",
          pt: "Só pode usar golpes de ataque por 3 turnos.",
        },
        sources: [["move", "taunt"], ["item", "mentalherb"]],
      },
      {
        name: inBoth("Encore"),
        icon: Repeat2,
        color: "#d6339c",
        text: {
          en: "Has to repeat its last move for 3 turns.",
          pt: "Precisa repetir o último golpe por 3 turnos.",
        },
        sources: [["move", "encore"], ["item", "mentalherb"]],
      },
      {
        name: inBoth("Disable"),
        icon: Hourglass,
        color: "#6d7a8c",
        text: {
          en: "Can't use its last move for 4 turns.",
          pt: "Não pode usar o último golpe por 4 turnos.",
        },
        sources: [["move", "disable"], ["item", "mentalherb"]],
      },
      {
        name: { en: "Drowsy", pt: "Sonolência" },
        icon: Moon,
        color: "#6d4fb3",
        text: {
          en: "Falls asleep at the end of the next turn, unless it switches out first.",
          pt: "Adormece no fim do próximo turno, a menos que saia de campo antes.",
        },
        sources: [["move", "yawn"]],
      },
      {
        name: inBoth("Perish Song"),
        icon: BrainCog,
        color: "#5a4b63",
        text: {
          en: "Everyone on the field who heard it faints after 3 turns, the singer included.",
          pt: "Todos em campo que ouviram a música desmaiam depois de 3 turnos, inclusive quem cantou.",
        },
        sources: [["move", "perishsong"]],
      },
      {
        name: inBoth("Substitute"),
        icon: Puzzle,
        color: "#1f86f2",
        text: {
          en: "Gives up 1/4 of its HP to put a decoy in front of it. The decoy takes the hits and stops most status moves.",
          pt: "Gasta 1/4 do HP para colocar um boneco à sua frente. O boneco recebe os ataques e barra a maioria dos golpes de status.",
        },
        sources: [["move", "substitute"]],
      },
    ],
  },
  {
    id: "weather",
    title: { en: "Weather", pt: "Clima" },
    note: {
      en: "Lasts 5 turns, or 8 with the matching rock. A new weather replaces the old one.",
      pt: "Dura 5 turnos, ou 8 com a rocha correspondente. Um clima novo substitui o anterior.",
    },
    effects: [
      {
        name: { en: "Sun", pt: "Sol" },
        icon: Sun,
        color: "#f59e0b",
        text: {
          en: "Fire moves deal 50% more damage and Water moves half. Nobody can be frozen, and Solar Beam needs no charging.",
          pt: "Golpes do tipo Fogo causam 50% mais dano e os do tipo Água, metade. Ninguém pode ser congelado, e Solar Beam não precisa carregar.",
        },
        sources: [["ability", "drought"], ["move", "sunnyday"], ["item", "heatrock"]],
      },
      {
        name: { en: "Rain", pt: "Chuva" },
        icon: CloudRain,
        color: "#2f7ff5",
        text: {
          en: "Water moves deal 50% more damage and Fire moves half. Thunder and Hurricane never miss.",
          pt: "Golpes do tipo Água causam 50% mais dano e os do tipo Fogo, metade. Thunder e Hurricane nunca erram.",
        },
        sources: [["ability", "drizzle"], ["move", "raindance"], ["item", "damprock"]],
      },
      {
        name: { en: "Sandstorm", pt: "Tempestade de areia" },
        icon: Tornado,
        color: "#b08a3e",
        text: {
          en: "Everyone else loses 1/16 of their HP every turn. Rock types also get 50% more Special Defense.",
          pt: "Todos os outros perdem 1/16 do HP a cada turno. O tipo Pedra também ganha 50% de Defesa Especial.",
        },
        immune: ["rock", "ground", "steel"],
        sources: [["ability", "sandstream"], ["move", "sandstorm"], ["item", "smoothrock"]],
      },
      {
        name: { en: "Snow", pt: "Neve" },
        icon: Snowflake,
        color: "#25b4d4",
        text: {
          en: "Ice types get 50% more Defense. Blizzard never misses, and Aurora Veil can be used.",
          pt: "O tipo Gelo ganha 50% de Defesa. Blizzard nunca erra, e Aurora Veil pode ser usado.",
        },
        sources: [["ability", "snowwarning"], ["move", "snowscape"], ["item", "icyrock"]],
      },
    ],
  },
  {
    id: "terrain",
    title: { en: "Terrain", pt: "Terreno" },
    note: {
      en: "Lasts 5 turns, or 8 with a Terrain Extender. It only touches Pokémon on the ground: Flying types, Levitate and Air Balloon are left out.",
      pt: "Dura 5 turnos, ou 8 com o Terrain Extender. Só afeta Pokémon no chão: ficam de fora o tipo Voador, Levitate e Air Balloon.",
    },
    effects: [
      {
        name: inBoth("Electric Terrain"),
        icon: Zap,
        color: "#e0a100",
        text: {
          en: "Electric moves deal 30% more damage, and nobody can fall asleep.",
          pt: "Golpes do tipo Elétrico causam 30% mais dano, e ninguém consegue adormecer.",
        },
        sources: [
          ["ability", "electricsurge"],
          ["move", "electricterrain"],
          ["item", "terrainextender"],
        ],
      },
      {
        name: inBoth("Grassy Terrain"),
        icon: Flower2,
        color: "#2fa84a",
        text: {
          en: "Grass moves deal 30% more damage, everyone heals 1/16 of their HP per turn, and Earthquake and Bulldoze deal half damage.",
          pt: "Golpes do tipo Planta causam 30% mais dano, todos recuperam 1/16 do HP por turno, e Earthquake e Bulldoze causam metade do dano.",
        },
        sources: [
          ["ability", "grassysurge"],
          ["move", "grassyterrain"],
          ["item", "terrainextender"],
        ],
      },
      {
        name: inBoth("Psychic Terrain"),
        icon: Sparkles,
        color: "#f43f7d",
        text: {
          en: "Psychic moves deal 30% more damage, and priority moves from opponents fail.",
          pt: "Golpes do tipo Psíquico causam 30% mais dano, e os golpes com prioridade dos oponentes falham.",
        },
        sources: [
          ["ability", "psychicsurge"],
          ["move", "psychicterrain"],
          ["item", "terrainextender"],
        ],
      },
      {
        name: inBoth("Misty Terrain"),
        icon: Waves,
        color: "#e85ccb",
        text: {
          en: "Dragon moves deal half damage, and nobody can get a new status condition or be confused.",
          pt: "Golpes do tipo Dragão causam metade do dano, e ninguém pode receber uma nova condição de status nem ficar confuso.",
        },
        sources: [["move", "mistyterrain"], ["item", "terrainextender"]],
      },
    ],
  },
  {
    id: "field",
    title: { en: "Speed control and screens", pt: "Controle de velocidade e telas" },
    note: {
      en: "They stay on the field even when Pokémon switch.",
      pt: "Continuam em campo mesmo quando os Pokémon trocam.",
    },
    effects: [
      {
        name: inBoth("Tailwind"),
        icon: Wind,
        color: "#7296f5",
        text: {
          en: "Doubles the Speed of your whole team for 4 turns, counting the one it's used on.",
          pt: "Dobra a Velocidade de todo o seu time por 4 turnos, contando aquele em que é usado.",
        },
        sources: [["move", "tailwind"]],
      },
      {
        name: inBoth("Trick Room"),
        icon: ArrowUpDown,
        color: "#d6339c",
        text: {
          en: "For 5 turns the slowest Pokémon move first. Using it again ends it early. Priority moves still go first.",
          pt: "Por 5 turnos, os Pokémon mais lentos agem primeiro. Usar de novo encerra o efeito. Golpes com prioridade continuam vindo antes.",
        },
        sources: [["move", "trickroom"]],
      },
      {
        name: { en: "Reflect and Light Screen", pt: "Reflect e Light Screen" },
        icon: ShieldHalf,
        color: "#0b91a8",
        text: {
          en: "Reflect weakens physical moves and Light Screen special ones: by half in Singles and by a third in Doubles. They last 5 turns and critical hits ignore them.",
          pt: "Reflect enfraquece golpes físicos e Light Screen, os especiais: pela metade em Singles e em um terço em Doubles. Duram 5 turnos, e acertos críticos os ignoram.",
        },
        sources: [["move", "reflect"], ["move", "lightscreen"], ["item", "lightclay"]],
      },
      {
        name: inBoth("Aurora Veil"),
        icon: Layers,
        color: "#25b4d4",
        text: {
          en: "Does the work of Reflect and Light Screen at once, but it can only be used in snow.",
          pt: "Faz o trabalho de Reflect e Light Screen ao mesmo tempo, mas só pode ser usado na neve.",
        },
        sources: [["move", "auroraveil"], ["item", "lightclay"]],
      },
      {
        name: inBoth("Safeguard"),
        icon: ShieldCheck,
        color: "#0c9a62",
        text: {
          en: "Keeps your team safe from status conditions and confusion for 5 turns.",
          pt: "Protege o seu time de condições de status e confusão por 5 turnos.",
        },
        sources: [["move", "safeguard"]],
      },
      {
        name: inBoth("Gravity"),
        icon: Gauge,
        color: "#8250f0",
        text: {
          en: "For 5 turns nobody is in the air, so Ground moves hit everyone. Accuracy goes up by two thirds.",
          pt: "Por 5 turnos ninguém fica no ar, então golpes do tipo Terrestre acertam todos. A precisão aumenta em dois terços.",
        },
        sources: [["move", "gravity"]],
      },
    ],
  },
  {
    id: "hazards",
    title: { en: "Entry hazards", pt: "Armadilhas de entrada" },
    note: {
      en: "They hit Pokémon that switch in, until Rapid Spin, Defog or Tidy Up clears them.",
      pt: "Atingem os Pokémon que entram em campo, até serem removidas por Rapid Spin, Defog ou Tidy Up.",
    },
    effects: [
      {
        name: inBoth("Stealth Rock"),
        icon: Mountain,
        color: "#a58b50",
        text: {
          en: "Takes 1/8 of the HP, more or less depending on how weak the Pokémon is to Rock: from 1/32 to half.",
          pt: "Tira 1/8 do HP, mais ou menos conforme a fraqueza do Pokémon ao tipo Pedra: de 1/32 até metade.",
        },
        sources: [["move", "stealthrock"], ["move", "stoneaxe"], ["move", "rapidspin"]],
      },
      {
        name: inBoth("Spikes"),
        icon: Bone,
        color: "#b9722d",
        text: {
          en: "Pokémon on the ground lose 1/8 of their HP, 1/6 with two layers or 1/4 with three.",
          pt: "Pokémon no chão perdem 1/8 do HP, 1/6 com duas camadas ou 1/4 com três.",
        },
        immune: ["flying"],
        sources: [["move", "spikes"], ["move", "ceaselessedge"], ["move", "defog"]],
      },
      {
        name: inBoth("Toxic Spikes"),
        icon: Droplets,
        color: "#a044d6",
        text: {
          en: "Poisons Pokémon on the ground, badly with two layers. A Poison type on the ground removes them by switching in.",
          pt: "Envenena Pokémon no chão, gravemente com duas camadas. Um Pokémon do tipo Venenoso no chão remove as camadas ao entrar em campo.",
        },
        immune: ["flying", "steel", "poison"],
        sources: [["move", "toxicspikes"], ["ability", "toxicdebris"], ["move", "tidyup"]],
      },
      {
        name: inBoth("Sticky Web"),
        icon: Shell,
        color: "#8aa80f",
        text: {
          en: "Lowers the Speed of Pokémon on the ground by one stage.",
          pt: "Reduz em um estágio a Velocidade dos Pokémon no chão.",
        },
        immune: ["flying"],
        sources: [["move", "stickyweb"]],
      },
    ],
  },
  {
    id: "rules",
    title: { en: "Battle basics", pt: "Básico da batalha" },
    note: { en: "The rules behind every turn.", pt: "As regras por trás de cada turno." },
    effects: [
      {
        name: { en: "Mega Evolution", pt: "Megaevolução" },
        icon: Sparkles,
        color: "#d98a00",
        text: {
          en: "Once per battle, a Pokémon holding its Mega Stone can evolve before it moves. Its new Speed already counts that turn.",
          pt: "Uma vez por batalha, um Pokémon que segura sua Mega Stone pode evoluir antes de agir. A nova Velocidade já vale naquele turno.",
        },
      },
      {
        name: { en: "Same-type bonus", pt: "Bônus de mesmo tipo" },
        icon: TrendingUp,
        color: "#0c9a62",
        text: {
          en: "Moves of one of the user's own types deal 50% more damage.",
          pt: "Golpes de um dos tipos do próprio usuário causam 50% mais dano.",
        },
      },
      {
        name: { en: "Critical hits", pt: "Acertos críticos" },
        icon: Crosshair,
        color: "#d0384a",
        text: {
          en: "1 in 24 moves, or 1 in 8 for moves that crit easily. They deal 50% more damage and ignore the target's defense boosts.",
          pt: "1 em cada 24 golpes, ou 1 em cada 8 para golpes com mais chance de crítico. Causam 50% mais dano e ignoram os aumentos de defesa do alvo.",
        },
        sources: [["item", "scopelens"]],
      },
      {
        name: { en: "Spread moves", pt: "Golpes em área" },
        icon: Target,
        color: "#e8590c",
        text: {
          en: "In Doubles, a move with more than one target deals 25% less damage to each of them.",
          pt: "Em Doubles, um golpe com mais de um alvo causa 25% menos dano em cada um deles.",
        },
        sources: [["move", "rockslide"], ["move", "wideguard"]],
      },
      {
        name: { en: "Stat stages", pt: "Estágios de atributo" },
        icon: ChevronsUp,
        color: "#1f86f2",
        text: {
          en: "Boosts go up to +6 and drops down to −6. +1 is 1.5×, +2 is 2× and +6 is 4×; −1 is 0.67× and −2 is 0.5×. Switching out resets them.",
          pt: "Aumentos vão até +6 e reduções até −6. +1 é 1,5×, +2 é 2× e +6 é 4×; −1 é 0,67× e −2 é 0,5×. Sair de campo zera tudo.",
        },
        sources: [["move", "swordsdance"], ["ability", "intimidate"], ["item", "whiteherb"]],
      },
      {
        name: inBoth("Protect"),
        icon: Shield,
        color: "#2fa84a",
        text: {
          en: "Blocks almost any move for one turn. Used twice in a row, it only works 1 in 3 times.",
          pt: "Bloqueia quase qualquer golpe por um turno. Usado duas vezes seguidas, só funciona 1 em cada 3 vezes.",
        },
        sources: [["move", "protect"], ["move", "detect"], ["move", "spikyshield"]],
      },
    ],
  },
];
