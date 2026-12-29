/**
 * Reads the Pokémon Champions data that Pokémon Showdown maintains (MIT):
 * which Pokémon, moves, items and abilities are in the game, their values and
 * who learns what.
 *
 * The tables are TypeScript source files. They are parsed and only their
 * literal values are read — nothing from the repository is ever executed.
 */
import ts from "typescript";
import { readEffects } from "../details/effects.mjs";
import { fetchJson, fetchText } from "./http.mjs";
import { toId } from "./ids.mjs";

const SOURCE = "https://raw.githubusercontent.com/smogon/pokemon-showdown/master/data";
const CLIENT = "https://play.pokemonshowdown.com/data";
const MOD = "mods/champions";

const NOT_A_LITERAL = Symbol("not a literal");

function readLiteral(node) {
  if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node)) {
    return readLiteral(node.expression);
  }
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) {
    const value = readLiteral(node.operand);
    return typeof value === "number" ? -value : NOT_A_LITERAL;
  }
  if (ts.isArrayLiteralExpression(node)) {
    return node.elements.map(readLiteral).filter((value) => value !== NOT_A_LITERAL);
  }
  if (ts.isObjectLiteralExpression(node)) {
    const result = {};
    for (const property of node.properties) {
      if (!ts.isPropertyAssignment(property)) continue;
      const { name } = property;
      if (!ts.isIdentifier(name) && !ts.isStringLiteralLike(name) && !ts.isNumericLiteral(name)) continue;
      const value = readLiteral(property.initializer);
      if (value !== NOT_A_LITERAL) result[name.text] = value;
    }
    return result;
  }
  return NOT_A_LITERAL;
}

/** Reads the object literal of the first `export const X = { … }` in a file. */
export function parseTable(source, file = "table.ts") {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
  for (const statement of tree.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    const initializer = statement.declarationList.declarations[0]?.initializer;
    if (initializer && ts.isObjectLiteralExpression(initializer)) return readLiteral(initializer);
  }
  throw new Error(`No data table found in ${file}`);
}

const loadTable = async (file) => parseTable(await fetchText(`${SOURCE}/${file}`), file);

/** Applies a mod's changes over the base table (`inherit: true` semantics). */
function applyMod(base, mod) {
  const result = { ...base };
  for (const [id, entry] of Object.entries(mod)) {
    const { inherit, ...changes } = entry;
    result[id] = inherit ? { ...base[id], ...changes } : { ...changes };
  }
  return result;
}

/** Legal in the game: Showdown marks everything else as non-standard. */
const isStandard = (entry) => !entry.isNonstandard;

/** In-game PP (Champions has no PP Ups: every move already has its maximum). */
export function championsPp(pp, noBoosts = false) {
  return noBoosts ? pp : (Math.min(pp, 20) / 5 + 1) * 4;
}

function describe(text) {
  const entry = { ...text, ...text?.champions };
  const value = text?.champions?.shortDesc ?? entry.shortDesc ?? entry.desc ?? "";
  return value.replace(/\bPokemon\b/g, "Pokémon").trim();
}

/** Move traits worth filtering by. */
const MOVE_FLAGS = [
  "contact",
  "punch",
  "sound",
  "slicing",
  "bite",
  "bullet",
  "pulse",
  "powder",
  "wind",
  "dance",
  "heal",
];

/** Items PokéAPI stores under an older name. */
const SPRITE_ALIASES = { leek: "stick" };

const itemSlug = (name) => {
  const slug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’.]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return SPRITE_ALIASES[slug] ?? slug;
};

/** The long texts, and the moves with the values of the main games. */
export async function loadTexts() {
  const [baseMoves, moveText, abilityText] = await Promise.all([
    fetchJson(`${CLIENT}/moves.json`),
    loadTable("text/moves.ts"),
    loadTable("text/abilities.ts"),
  ]);
  return { baseMoves, moveText, abilityText };
}

export async function loadShowdown() {
  const [
    pokedex,
    baseMoves,
    formats,
    learnsets,
    modMoves,
    baseItems,
    modItems,
    moveText,
    itemText,
    abilityText,
  ] = await Promise.all([
    fetchJson(`${CLIENT}/pokedex.json`),
    fetchJson(`${CLIENT}/moves.json`),
    loadTable(`${MOD}/formats-data.ts`),
    loadTable(`${MOD}/learnsets.ts`),
    loadTable(`${MOD}/moves.ts`),
    loadTable("items.ts"),
    loadTable(`${MOD}/items.ts`),
    loadTable("text/moves.ts"),
    loadTable("text/items.ts"),
    loadTable("text/abilities.ts"),
  ]);

  const legal = new Set(
    Object.entries(formats)
      .filter(([id, entry]) => isStandard(entry) && entry.tier !== "Illegal" && pokedex[id])
      .map(([id]) => id),
  );
  // A form without an entry of its own is as legal as its base species. Only
  // the ones that play differently (Meowstic-F, Palafin-Hero) are worth listing.
  const plays = (entry) => JSON.stringify([entry.types, entry.baseStats, entry.abilities]);
  for (const [id, entry] of Object.entries(pokedex)) {
    if (!entry.forme || !entry.baseStats || formats[id] || !isStandard(entry)) continue;
    const base = toId(entry.baseSpecies);
    if (legal.has(base) && plays(entry) !== plays(pokedex[base])) legal.add(id);
  }
  const speciesIds = [...legal];

  const moves = {};
  for (const [id, move] of Object.entries(applyMod(baseMoves, modMoves))) {
    const effects = readEffects(move);
    moves[id] = {
      name: move.name,
      type: toId(move.type),
      category: toId(move.category),
      power: move.basePower || null,
      accuracy: move.accuracy === true ? null : move.accuracy,
      pp: championsPp(move.pp, move.noPPBoosts),
      priority: move.priority ?? 0,
      target: move.target,
      flags: MOVE_FLAGS.filter((flag) => move.flags?.[flag]),
      description: describe(moveText[id]),
      ...(effects ? { effects } : {}),
    };
  }

  const items = {};
  for (const [id, item] of Object.entries(applyMod(baseItems, modItems))) {
    if (!isStandard(item) || !item.name) continue;
    items[id] = {
      name: item.name,
      sprite: itemSlug(item.name),
      description: describe(itemText[id]),
      // { charizard: "charizardmegax" }
      megaStone: item.megaStone
        ? Object.fromEntries(
            Object.entries(item.megaStone).map(([from, to]) => [toId(from), toId(to)]),
          )
        : null,
    };
  }

  return { pokedex, speciesIds, learnsets, moves, items, abilityText, describe };
}
