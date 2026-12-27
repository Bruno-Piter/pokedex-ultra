import {
  hydrateChampions,
  type ChampionsData,
  type DexFile,
  type MetaFile,
  type Tier,
} from "@/lib/data/champions";

export const DEX: DexFile = {
  schema: 1,
  species: {
    charizard: {
      id: 6,
      slug: "charizard",
      name: "Charizard",
      num: 6,
      types: ["fire", "flying"],
      stats: [78, 84, 78, 109, 85, 100],
      abilities: ["blaze", "solarpower"],
      weight: 90.5,
      sprites: 63,
      moves: [0, 1, 2],
    },
    charizardmegay: {
      id: 10035,
      slug: "charizard-mega-y",
      name: "Mega Charizard Y",
      num: 6,
      types: ["fire", "flying"],
      stats: [78, 104, 78, 159, 115, 100],
      abilities: ["drought"],
      weight: 100.5,
      sprites: 63,
      base: "charizard",
      mega: true,
      stone: "charizarditey",
    },
    aegislash: {
      id: 681,
      slug: "aegislash-shield",
      name: "Aegislash",
      num: 681,
      types: ["steel", "ghost"],
      stats: [60, 50, 140, 50, 140, 60],
      abilities: ["stancechange"],
      weight: 53,
      sprites: 63,
      moves: [2],
    },
    aegislashblade: {
      id: 10026,
      slug: "aegislash-blade",
      name: "Blade Aegislash",
      num: 681,
      types: ["steel", "ghost"],
      stats: [60, 140, 50, 140, 50, 60],
      abilities: ["stancechange"],
      weight: 53,
      sprites: 63,
      base: "aegislash",
      battleOnly: true,
    },
    rillaboom: {
      id: 812,
      slug: "rillaboom",
      name: "Rillaboom",
      num: 812,
      types: ["grass"],
      stats: [100, 125, 90, 60, 70, 85],
      abilities: ["grassysurge"],
      weight: 90,
      sprites: 63,
      moves: [2, 3],
    },
  },
  moves: {
    heatwave: move("Heat Wave", "fire", "special", 95),
    overheat: move("Overheat", "fire", "special", 130),
    protect: move("Protect", "normal", "status", null),
    woodhammer: move("Wood Hammer", "grass", "physical", 120),
  },
  abilities: {
    blaze: { name: "Blaze", description: "" },
    drought: { name: "Drought", description: "" },
    grassysurge: { name: "Grassy Surge", description: "" },
    solarpower: { name: "Solar Power", description: "" },
    stancechange: { name: "Stance Change", description: "" },
  },
  items: {
    charizarditey: {
      name: "Charizardite Y",
      description: "",
      sprite: "charizardite-y",
      megaStone: { charizard: "charizardmegay" },
    },
    focussash: { name: "Focus Sash", description: "", sprite: "focus-sash" },
    sitrusberry: { name: "Sitrus Berry", description: "", sprite: "sitrus-berry" },
  },
};

function move(
  name: string,
  type: string,
  category: "physical" | "special" | "status",
  power: number | null,
): DexFile["moves"][string] {
  return {
    name,
    type,
    category,
    power,
    accuracy: 100,
    pp: 8,
    priority: 0,
    target: "normal",
    flags: [],
    description: "",
  };
}

function usage(
  rank: number,
  count: number,
  wins: number,
  matches: number,
  tier: Tier | null,
): MetaFile["pokemon"][string] {
  return {
    rank,
    usage: count / 100,
    trend: 0,
    tier,
    score: wins / matches,
    count,
    wins,
    matches,
    moves: [["protect", count / 2]],
    items: [],
    abilities: [],
    natures: [],
    mates: [],
    builds: [],
    teams: [],
  };
}

/** 100 teams: Rillaboom on 50, Charizard on 20 (half of them mega), Aegislash on 1. */
export const META: MetaFile = {
  schema: 1,
  regulation: { id: "M-X", name: "Regulation Set M-X", start: "2026-01-01" },
  totals: { tournaments: 2, teams: 100, matches: 300, lastEvent: "2026-01-20" },
  pokemon: {
    rillaboom: usage(1, 50, 150, 300, "B"),
    charizard: {
      ...usage(2, 20, 80, 120, "S"),
      mates: [["rillaboom", 10, 30, 40]],
      builds: [
        {
          ability: "blaze",
          item: "charizarditey",
          moves: ["heatwave", "overheat", "protect"],
          natures: [["timid", 8]],
          mates: ["rillaboom"],
          count: 10,
          wins: 40,
          matches: 50,
        },
        {
          ability: "solarpower",
          item: "focussash",
          moves: ["heatwave", "protect"],
          natures: [],
          mates: [],
          count: 5,
          wins: 10,
          matches: 20,
        },
      ],
      teams: [0, 1],
    },
    aegislash: usage(3, 1, 4, 4, null),
  },
  megas: {
    charizardmegay: {
      species: "charizard",
      stone: "charizarditey",
      usage: 0.1,
      tier: "A",
      score: 0.6,
      count: 10,
      wins: 40,
      matches: 60,
    },
  },
  moves: {
    protect: { count: 60, users: [["rillaboom", 45], ["charizard", 15]] },
    heatwave: { count: 18, users: [["charizard", 18]] },
  },
  items: { sitrusberry: { count: 30, users: [["rillaboom", 30]] } },
  abilities: { grassysurge: { count: 50, users: [["rillaboom", 50]] } },
  cores: { pairs: [], trios: [] },
};

export function makeChampions(): ChampionsData {
  return hydrateChampions(DEX, META, { version: "test", generatedAt: "2026-01-21", remote: false });
}
