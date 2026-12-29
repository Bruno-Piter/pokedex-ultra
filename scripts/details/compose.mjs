/**
 * Puts together the file of each language with the long descriptions of moves,
 * abilities and items: public/data/details-en.json, -pt.json and -ja.json. Each
 * sentence goes in a line of its own, for the app to list them.
 */
import { itemNote } from "./items.mjs";
import { putNames, splitSentences, translateText } from "./sentences.mjs";

/** Abilities that only summon a weather or a terrain, and the move that does the same. */
const ABILITY_FIELDS = {
  drizzle: "raindance",
  drought: "sunnyday",
  orichalcumpulse: "sunnyday",
  sandstream: "sandstorm",
  sandspit: "sandstorm",
  snowwarning: "snowscape",
  electricsurge: "electricterrain",
  hadronengine: "electricterrain",
  grassysurge: "grassyterrain",
  seedsower: "grassyterrain",
  mistysurge: "mistyterrain",
  psychicsurge: "psychicterrain",
};

/** What the field does, without when the move fails. */
const fieldText = (text) =>
  splitSentences(text)
    .filter((sentence) => !sentence.startsWith("Fails if"))
    .join(" ");

/** "Has a 10% chance to burn the target." says no more than the effects the app shows in chips. */
const repeatsEffects = (text, facts) =>
  Boolean(facts?.effects) && splitSentences(text).length === 1 && !/unless|not less/.test(text);

const mapValues = (table, convert) =>
  Object.fromEntries(
    Object.entries(table).flatMap(([id, value]) => {
      const converted = convert(value, id);
      return converted ? [[id, converted]] : [];
    }),
  );

/**
 * @param {"en" | "pt" | "ja"} language
 * @param {object} input
 * @param {object} input.texts      data/details/en.json
 * @param {Record<string, object>} input.facts  data/details/moves.json
 * @param {Record<string, string>} [input.sentences]  data/details/<language>.json
 * @param {object} [input.names]    data/i18n/ja-names.json, only for Japanese
 * @param {Record<string, object>} input.items  items of data/champions/dex.json
 */
export function composeDetails(language, { texts, facts, sentences, names, items }) {
  // A few names are both a move and an item; moves are the ones texts mention.
  const official = names && { ...names.items, ...names.abilities, ...names.moves };
  // A text without its translation stays in English until it gets one.
  const translate = (text) =>
    (sentences && translateText(text, sentences, official)) ?? splitSentences(text).join("\n");
  const translateAll = (table) => mapValues(table, translate);

  return {
    moves: mapValues(texts.moves, (text, id) => (repeatsEffects(text, facts[id]) ? null : translate(text))),
    abilities: translateAll(texts.abilities),
    fields: mapValues(ABILITY_FIELDS, (move) => translate(fieldText(texts.moves[move]))),
    items: mapValues(items, (item, id) => {
      const note = itemNote(id, item)?.[language];
      return note && putNames(note, official).replace(/(?<=\.) (?=\p{Lu})|(?<=。)/gu, "\n").trim();
    }),
    champions: {
      moves: translateAll(texts.champions.moves),
      abilities: translateAll(texts.champions.abilities),
    },
  };
}
