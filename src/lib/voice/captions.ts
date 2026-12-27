/** A comma or a full stop takes about as long as this many letters. */
const PAUSES: Record<string, number> = { ",": 3, ":": 4, ".": 8, "!": 8, "?": 8 };

/** When each word is said, from 0 (start) to 1 (end), judging by its length. */
export function timeWords(text: string): { word: string; at: number }[] {
  let spent = 0;
  const words = text.split(" ").map((word) => {
    const at = spent;
    spent += word.length + 1 + (PAUSES[word.at(-1) ?? ""] ?? 0);
    return { word, at };
  });
  // The recording ends with the last word, without the pause after it.
  const total = Math.max(1, spent - (PAUSES[text.at(-1) ?? ""] ?? 0));
  return words.map(({ word, at }) => ({ word, at: at / total }));
}
