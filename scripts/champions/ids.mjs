/**
 * Matching between the ids used by each source.
 *
 * Showdown ids ("ninetalesalola") are the common ground: Limitless uses the
 * same ids with dashes and Pokémon Champions Battle Data uses them as is.
 * Only PokéAPI (our catalog) needs a lookup, because it names forms its own way.
 */
export function toId(text) {
  return String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]/g, "");
}

/** Forms whose PokéAPI slug can't be derived from the Showdown name. */
const SLUG_OVERRIDES = {
  greninjabond: "greninja-battle-bond",
  meowsticmmega: "meowstic-male-mega",
  meowsticfmega: "meowstic-female-mega",
};

const FORME_ALIASES = { f: "female", m: "male" };

/** Returns a function that maps a Showdown species to its catalog entry. */
export function createCatalogMatcher(catalog, pokedex) {
  const bySlug = new Map(catalog.map((entry) => [entry.name, entry]));
  const byId = new Map(catalog.map((entry) => [toId(entry.name), entry]));
  const defaults = new Map(
    catalog.filter((entry) => entry.isDefault).map((entry) => [entry.speciesId, entry]),
  );

  return function match(id) {
    const override = SLUG_OVERRIDES[id];
    if (override) return bySlug.get(override) ?? null;

    const species = pokedex[id];
    if (!species) return null;
    if (!species.forme) return defaults.get(species.num) ?? null;

    const base = toId(species.baseSpecies ?? species.name);
    const forme = toId(species.forme);
    return (
      byId.get(base + forme) ??
      byId.get(base + (FORME_ALIASES[forme] ?? forme)) ??
      // "Tauros-Paldea-Aqua" → "tauros-paldea-aqua-breed", "Raichu-Mega-X" → …
      catalog.find((entry) => entry.speciesId === species.num && toId(entry.name).startsWith(base + forme)) ??
      null
    );
  };
}
