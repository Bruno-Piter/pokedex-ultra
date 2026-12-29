import { describe, expect, it } from "vitest";
import { makeChampions } from "@/test/champions-fixtures";
import { filterAbilities, filterItems, filterMoves, getItemKind } from "./data-lists";
import { getBuilds } from "./form-builds";
import { getHighlights } from "./highlights";
import { DEFAULT_LIST_FILTERS, filterChampions, getListMetric, type ListFilters } from "./pokemon-list";
import { getHiddenGems, groupByTier } from "./tiers";

const data = makeChampions();
const ids = (list: { id: string }[]) => list.map(({ id }) => id);

describe("filterChampions", () => {
  const find = (filters: Partial<ListFilters>) =>
    ids(filterChampions(data, { ...DEFAULT_LIST_FILTERS, ...filters }));

  it("sorts by usage, counting megas on their own", () => {
    expect(find({})).toEqual(["rillaboom", "charizard", "charizardmegay", "aegislash"]);
  });

  it("filters by form, type and search", () => {
    expect(find({ forms: "megas" })).toEqual(["charizardmegay"]);
    expect(find({ forms: "pokemon", types: ["fire", "flying"] })).toEqual(["charizard"]);
    expect(find({ types: ["fire", "grass"] })).toEqual([]);
    expect(find({ search: "chari", forms: "pokemon" })).toEqual(["charizard"]);
  });

  it("lists win rates from few matches last, in both directions", () => {
    // Aegislash won all of its 4 matches.
    expect(find({ sort: "winRate" }).at(-1)).toBe("aegislash");
    expect(find({ sort: "winRate", reversed: true })).toEqual([
      "rillaboom",
      "charizard",
      "charizardmegay",
      "aegislash",
    ]);
  });

  it("sorts by stats and by name", () => {
    expect(find({ sort: "attack" })[0]).toBe("rillaboom");
    expect(find({ sort: "speed", reversed: true })[0]).toBe("aegislash");
    expect(find({ sort: "name" })[0]).toBe("aegislash");
  });

  it("does not reorder the shared list", () => {
    find({ sort: "name" });
    expect(data.list[0].id).toBe("charizard");
  });
});

describe("getListMetric", () => {
  it("shows what the list is sorted by", () => {
    const rillaboom = data.byId.get("rillaboom")!;
    expect(getListMetric(data, rillaboom, "usage", "en")).toEqual({ label: "Use", value: "50%" });
    expect(getListMetric(data, rillaboom, "winRate", "en")).toEqual({
      label: "Win",
      value: "50.0%",
    });
    expect(getListMetric(data, rillaboom, "winRate", "pt")).toEqual({
      label: "Vit.",
      value: "50,0%",
    });
    expect(getListMetric(data, rillaboom, "attack", "en")?.value).toBe("125");
  });
});

describe("tiers", () => {
  it("groups Pokémon and megas, skipping empty tiers", () => {
    expect(groupByTier(data, "pokemon").map(({ tier, entries }) => [tier, entries.length])).toEqual([
      ["S", 1],
      ["B", 1],
    ]);
    expect(groupByTier(data, "megas")[0].entries[0].pokemon.id).toBe("charizardmegay");
  });

  it("suggests strong Pokémon that are too rare for a tier", () => {
    expect(getHiddenGems(data).map(({ pokemon }) => pokemon.id)).toEqual(["aegislash"]);
  });
});

describe("getHighlights", () => {
  it("picks the most used, the top tiers and the best megas", () => {
    const highlights = getHighlights(data);
    expect(highlights.mostUsed[0].pokemon.id).toBe("rillaboom");
    expect(highlights.topTier.map(({ pokemon, tier }) => [pokemon.id, tier])).toEqual([
      ["charizard", "S"],
    ]);
    expect(highlights.topMegas.map(({ pokemon }) => pokemon.id)).toEqual(["charizardmegay"]);
  });
});

describe("getBuilds", () => {
  it("keeps only the builds holding the stone for a mega", () => {
    expect(getBuilds(data, data.byId.get("charizard")!)).toHaveLength(2);
    expect(getBuilds(data, data.byId.get("charizardmegay")!).map(({ item }) => item)).toEqual([
      "charizarditey",
    ]);
  });
});

describe("move, item and ability lists", () => {
  const moves = (filters: object) =>
    ids(filterMoves(data, { search: "", types: [], category: "all", target: "all", sort: "usage", ...filters }));

  it("sorts moves by usage, power or name", () => {
    expect(moves({}).slice(0, 2)).toEqual(["protect", "heatwave"]);
    expect(moves({ sort: "power" })[0]).toBe("overheat");
    expect(moves({ sort: "name" })[0]).toBe("heatwave");
  });

  it("filters moves by type, category and search", () => {
    expect(moves({ types: ["fire"], sort: "name" })).toEqual(["heatwave", "overheat"]);
    expect(moves({ category: "status" })).toEqual(["protect"]);
    expect(moves({ search: "wave heat" })).toEqual(["heatwave"]);
  });

  it("filters moves by who they hit", () => {
    expect(moves({ target: "single" })).toHaveLength(4);
    expect(moves({ target: "foes" })).toEqual([]);
  });

  it("tells berries and Mega Stones from other items", () => {
    expect(getItemKind(data.items.get("sitrusberry")!)).toBe("berries");
    expect(getItemKind(data.items.get("charizarditey")!)).toBe("megaStones");
    expect(ids(filterItems(data, { search: "", kind: "held" }))).toEqual(["focussash"]);
    expect(ids(filterItems(data, { search: "", kind: "all" }))[0]).toBe("sitrusberry");
  });

  it("sorts abilities by usage or name", () => {
    expect(ids(filterAbilities(data, { search: "", sort: "usage" }))[0]).toBe("grassysurge");
    expect(ids(filterAbilities(data, { search: "", sort: "name" }))[0]).toBe("blaze");
  });
});
