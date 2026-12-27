import { getTheme, type ThemeId } from "@/lib/theme";

/**
 * How the Pokédex sounds. The recordings are a plain voice; these effects turn
 * it into a small talking device, so tuning them needs no new recordings.
 */
const VOICE = {
  /** Range of a small speaker, in Hz. */
  highpass: 300,
  lowpass: 6200,
  /** Boost that keeps the words clear: Hz and dB. */
  presence: { frequency: 2400, gain: 4 },
  /** Metallic buzz: the voice multiplied by a low tone. */
  ring: { frequency: 88, mix: 0.16 },
  /** Delay too short to be an echo: speaking inside a small box. */
  box: { seconds: 0.0043, feedback: 0.42, mix: 0.28 },
};

type Beeps = {
  wave: OscillatorType;
  gain: number;
  /** Times in seconds; with two frequencies, the note glides. */
  notes: [start: number, length: number, from: number, to?: number][];
};

/** Beeps before the words: each Pokédex keeps its own. */
const BEEPS: Record<ThemeId, Beeps> = {
  kanto: {
    wave: "square",
    gain: 0.09,
    notes: [
      [0, 0.06, 1245],
      [0.09, 0.06, 1568],
      [0.18, 0.09, 1976],
    ],
  },
  sinnoh: {
    wave: "sine",
    gain: 0.21,
    notes: [
      [0, 0.14, 1318.5],
      [0.13, 0.22, 1975.5],
    ],
  },
  rotom: {
    wave: "square",
    gain: 0.09,
    notes: [
      [0, 0.09, 620, 1350],
      [0.12, 0.13, 900, 2050],
    ],
  },
  ultra: {
    wave: "triangle",
    gain: 0.21,
    notes: [
      [0, 0.26, 420, 1260],
      [0.2, 0.24, 1660],
    ],
  },
};

/** Plays the beeps of the current Pokédex. Returns their length in seconds. */
export function playBeeps(context: AudioContext, theme: string | undefined): number {
  const { wave, gain, notes } = BEEPS[getTheme(theme).id];
  let end = 0;
  for (const [start, length, from, to = from] of notes) {
    const at = context.currentTime + start;
    const tone = context.createOscillator();
    tone.type = wave;
    tone.frequency.setValueAtTime(from, at);
    tone.frequency.exponentialRampToValueAtTime(to, at + length);
    const volume = context.createGain();
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(gain, at + 0.006);
    volume.gain.setValueAtTime(gain, at + length * 0.6);
    volume.gain.linearRampToValueAtTime(0, at + length);
    tone.connect(volume).connect(context.destination);
    tone.start(at);
    tone.stop(at + length);
    end = Math.max(end, start + length);
  }
  return end;
}

/**
 * Connects `source` to the speakers through the effects of the voice.
 * Returns the analyser to follow the loudness, and a cleanup function.
 */
export function connectVoice(context: AudioContext, source: AudioNode) {
  const filter = (type: BiquadFilterType, frequency: number, gain = 0, q = 0.8) => {
    const node = context.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.gain.value = gain;
    node.Q.value = q;
    return node;
  };
  const level = (gain: number) => {
    const node = context.createGain();
    node.gain.value = gain;
    return node;
  };
  const { highpass, lowpass, presence, ring, box } = VOICE;

  const voice = filter("peaking", presence.frequency, presence.gain, 1);
  source.connect(filter("highpass", highpass)).connect(filter("lowpass", lowpass)).connect(voice);

  const mix = context.createDynamicsCompressor();
  mix.threshold.value = -20;
  mix.ratio.value = 4;
  voice.connect(level(1 - ring.mix * 0.5 - box.mix * 0.4)).connect(mix);

  // A gain that swings between -1 and 1 multiplies the voice by the tone.
  const buzz = context.createOscillator();
  buzz.frequency.value = ring.frequency;
  const multiplier = level(0);
  buzz.connect(multiplier.gain);
  buzz.start();
  voice.connect(multiplier).connect(level(ring.mix * 2)).connect(mix);

  const line = context.createDelay(1);
  line.delayTime.value = box.seconds;
  voice.connect(line);
  line.connect(level(box.feedback)).connect(line);
  line.connect(level(box.mix)).connect(mix);

  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  mix.connect(analyser).connect(context.destination);

  return {
    analyser,
    disconnect: () => {
      buzz.stop();
      analyser.disconnect();
    },
  };
}
