/**
 * Writes the long descriptions of moves and abilities, from the texts Pokémon
 * Showdown keeps (MIT):
 *
 *   data/details/en.json     the text of every move and ability in the app, and
 *                            apart the ones that work differently in Champions
 *   data/details/moves.json  who each move hits and what else it does
 *
 * The translations (data/details/pt.json and ja.json) go sentence by sentence
 * and are written by hand: this script lists the ones missing. Run it with
 * `npm run details` when Showdown changes its texts.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toId } from "../champions/ids.mjs";
import { loadTexts } from "../champions/showdown.mjs";
import { editSentence, findUnusedRules } from "./edits.mjs";
import { readEffects } from "./effects.mjs";
import { itemNote } from "./items.mjs";
import { findMissing, splitSentences } from "./sentences.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT_DIR = path.join(ROOT, "data", "details");
const LANGUAGES = ["pt", "ja"];

/** PokéAPI keeps the old spelling. */
const SHOWDOWN_IDS = { vicegrip: "visegrip" };

const readJson = async (...file) => JSON.parse(await readFile(path.join(ROOT, ...file), "utf8"));

const catalog = await readJson("public", "data", "catalog.json").catch(() => {
  throw new Error("public/data/catalog.json not found — run `npm run data:build` first.");
});
const dex = await readJson("data", "champions", "dex.json");
const { baseMoves, moveText, abilityText } = await loadTexts();

const seen = new Set();
function edit(text) {
  const sentences = splitSentences(text);
  sentences.forEach((sentence) => seen.add(sentence));
  return sentences.map(editSentence).filter(Boolean).join(" ");
}

/** Nothing when the text only repeats the short description. */
const longText = (entry, text) => (text && text !== entry.shortDesc ? edit(text) : null);

function collect(source, ids, championsIds) {
  const texts = {};
  const champions = {};
  for (const id of [...new Set([...ids, ...championsIds])].sort()) {
    const entry = source[id];
    if (!entry) continue;
    const text = longText(entry, entry.desc);
    if (text) texts[id] = text;
    const own = championsIds.includes(id) && longText(entry, entry.champions?.desc);
    if (own && own !== text) champions[id] = own;
  }
  return { texts, champions };
}

const moveIds = catalog.moveNames.map(toId);
const moves = collect(moveText, moveIds, Object.keys(dex.moves));
const abilities = collect(abilityText, Object.keys(catalog.abilities).map(toId), Object.keys(dex.abilities));
const texts = {
  moves: moves.texts,
  abilities: abilities.texts,
  champions: { moves: moves.champions, abilities: abilities.champions },
};
const moveData = Object.fromEntries(
  moveIds.flatMap((id) => {
    const move = baseMoves[SHOWDOWN_IDS[id] ?? id];
    if (!move) return [];
    const effects = readEffects(move);
    return [[id, { target: move.target, ...(effects ? { effects } : {}) }]];
  }),
);

await mkdir(OUT_DIR, { recursive: true });
await writeFile(path.join(OUT_DIR, "en.json"), `${JSON.stringify(texts, null, 2)}\n`);
await writeFile(path.join(OUT_DIR, "moves.json"), `${JSON.stringify(moveData)}\n`);

const all = [moves, abilities].flatMap((kind) => [kind.texts, kind.champions]).flatMap(Object.values);
console.log(`${all.length} texts, ${Object.keys(moveData).length} moves`);

const unused = findUnusedRules([...seen]);
if (unused.length > 0) console.warn(`  ! rules in edits.mjs that match nothing:\n${unused.map((rule) => `    ${rule}`).join("\n")}`);
const withoutNote = Object.entries(dex.items).filter(([id, item]) => !itemNote(id, item));
if (withoutNote.length > 0) console.warn(`  ! items without a note in items.mjs: ${withoutNote.map(([id]) => id).join(", ")}`);

for (const language of LANGUAGES) {
  const translations = await readJson("data", "details", `${language}.json`).catch(() => ({}));
  const missing = findMissing(all, translations);
  if (missing.length === 0) continue;
  process.exitCode = 1;
  console.warn(`  ! ${missing.length} sentences to translate in data/details/${language}.json:`);
  for (const sentence of missing) console.warn(`    ${sentence}`);
}
