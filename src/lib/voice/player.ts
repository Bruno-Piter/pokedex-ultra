import type { Language } from "@/lib/i18n/language";
import { createViewStore } from "@/lib/view-store";
import { connectVoice, playBeeps } from "@/lib/voice/effects";

type VoiceState = {
  status: "idle" | "loading" | "playing" | "failed";
  /** What is being read: the national dex number. */
  species: number | null;
  language: Language | null;
  /** Seconds until the first word and from there to the end, once it is playing. */
  delay: number;
  duration: number;
};

const IDLE: VoiceState = {
  status: "idle",
  species: null,
  language: null,
  delay: 0,
  duration: 0,
};
const state = createViewStore<VoiceState>(IDLE);

let current: { stop: () => void } | null = null;
let analyser: AnalyserNode | null = null;

export const useVoice = state.use;

export function stopVoice() {
  current?.stop();
  current = null;
  analyser = null;
  state.set(IDLE);
}

/**
 * Reads an entry aloud. Call it from a tap: browsers only allow sound then.
 * The beeps of the current Pokédex start right away and cover the download.
 */
export async function speak(
  species: number,
  language: Language,
  theme: string | undefined,
  getUrl: () => Promise<string>,
) {
  stopVoice();
  const request = new AbortController();
  // One for each entry: closing it frees the speaker, which otherwise stays on and uses battery.
  const context = new AudioContext();
  const run = {
    stop: () => {
      request.abort();
      void context.close();
    },
  };
  current = run;
  state.set({ status: "loading", species, language });

  try {
    await context.resume();
    const beepsEnd = context.currentTime + playBeeps(context, theme) + 0.12;

    const response = await fetch(await getUrl(), { signal: request.signal });
    if (!response.ok) throw new Error(`Voice ${response.status}`);
    const recording = await context.decodeAudioData(await response.arrayBuffer());
    if (current !== run) return;

    const source = context.createBufferSource();
    source.buffer = recording;
    analyser = connectVoice(context, source);

    const start = Math.max(context.currentTime, beepsEnd);
    source.start(start);
    source.onended = () => {
      if (current === run) stopVoice();
    };
    state.set({
      status: "playing",
      delay: start - context.currentTime,
      duration: recording.duration,
    });
  } catch {
    if (current !== run) return;
    stopVoice();
    state.set({ status: "failed", species, language });
  }
}

const samples = new Float32Array(512);

/** Loudness of the voice at this moment, from 0 to 1. */
export function getVoiceLevel(): number {
  if (!analyser) return 0;
  analyser.getFloatTimeDomainData(samples);
  const sum = samples.reduce((total, value) => total + value * value, 0);
  return Math.min(1, Math.sqrt(sum / samples.length) * 5);
}
