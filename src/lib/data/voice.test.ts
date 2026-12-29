import { describe, expect, it } from "vitest";
import en from "../../../data/voice/en.json";
import ja from "../../../data/voice/ja.json";
import pt from "../../../data/voice/pt.json";
import { recordingUrl, RECORDINGS_URL } from "@/lib/voice/recordings";

type Entry = { name: string; text: string; say?: string; read?: Record<string, string> };

const SPECIES = 1025;
const LANGUAGES = [
  {
    language: "pt",
    entries: pt as Record<string, Entry>,
    opening: (name: string) => `${name}, o Pokémon `,
    readable: /^[\p{Script=Latin} ,.:?!-]+$/u,
    length: [110, 230],
  },
  {
    language: "en",
    entries: en as Record<string, Entry>,
    opening: (name: string) => `${name}, the `,
    readable: /^[\p{Script=Latin} ,.:?!'-]+$/u,
    length: [110, 235],
  },
  {
    language: "ja",
    entries: ja as Record<string, Entry>,
    opening: (name: string) => `${name}、`,
    // Three kinds have a number or letters: "２まいがいポケモン".
    readable: /^(、[０-９Ａ-Ｚ]+)?[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー、。！？]+$/u,
    length: [45, 130],
  },
] as const;

describe.each(LANGUAGES)("Pokédex entries in $language", (voice) => {
  const list = Object.entries(voice.entries);

  it("cover every species, in dex order", () => {
    expect(list.map(([species]) => Number(species))).toEqual(
      Array.from({ length: SPECIES }, (_, index) => index + 1),
    );
  });

  it("start with the name and what kind of Pokémon it is", () => {
    const odd = list.filter(([, { name, text }]) => !text.startsWith(voice.opening(name)));
    expect(odd).toEqual([]);
  });

  it("have only what the voice can read, in a caption-sized length", () => {
    const [shortest, longest] = voice.length;
    const odd = list.filter(
      ([, { name, say, text }]) =>
        !voice.readable.test(text.slice(name.length)) ||
        (say !== undefined && !/^[\p{L}' -]+$/u.test(say)) ||
        text.length < shortest ||
        text.length > longest,
    );
    expect(odd).toEqual([]);
  });

  it("correct only words that are in the text", () => {
    const odd = list.filter(([, { text, read = {} }]) =>
      Object.keys(read).some((word) => !text.includes(word)),
    );
    expect(odd).toEqual([]);
  });

  it("are all different", () => {
    expect(new Set(list.map(([, { text }]) => text)).size).toBe(list.length);
  });

  it("have a folder of recordings of their own, which the service worker keeps", () => {
    const urls = LANGUAGES.map(({ language }) => recordingUrl(language, 25, "abc"));
    expect(new Set(urls).size).toBe(LANGUAGES.length);
    expect(recordingUrl(voice.language, 25, "abc").startsWith(RECORDINGS_URL)).toBe(true);
  });
});
