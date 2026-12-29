/**
 * The long descriptions are translated sentence by sentence, because many moves
 * share theirs: data/details/pt.json and ja.json go from an English sentence to
 * its translation.
 */

/** "Power is 1.3× in Rain. Hits twice." → two sentences; decimals don't split. */
export function splitSentences(text) {
  return text.split(/(?<=\.\)?)\s+(?=[A-Z("0-9])/).map((sentence) => sentence.trim()).filter(Boolean);
}

/** Japanese translations write names as {Big Root}, and get the official one here. */
export function putNames(sentence, names) {
  return sentence.replace(/\{([^}]+)\}/g, (_, name) => {
    const local = names?.[name];
    if (!local) throw new Error(`No official name for "${name}"`);
    return local;
  });
}

/** Null when a sentence has no translation: better all in English than half of it. */
export function translateText(text, sentences, names) {
  const translated = splitSentences(text).map((sentence) => sentences[sentence]);
  return translated.every(Boolean)
    ? translated.map((sentence) => putNames(sentence, names)).join("\n")
    : null;
}

export function findMissing(texts, sentences) {
  return [...new Set(texts.flatMap(splitSentences))].filter((sentence) => !sentences[sentence]);
}
