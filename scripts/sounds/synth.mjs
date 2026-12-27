/**
 * Tiny synthesizer for the opening sounds: everything is computed here, from
 * waves and noise, so nothing comes from the anime or the games.
 */
export const RATE = 44100;

/** Seeded noise, so building twice gives the same files. */
function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2147483648 - 1;
  };
}

const WAVES = {
  sine: (phase) => Math.sin(2 * Math.PI * phase),
  triangle: (phase) => 1 - 4 * Math.abs((phase % 1) - 0.5),
  /** Square with rounded corners: the beep of an old toy, without the harshness. */
  square: (phase) => Math.tanh(3.2 * Math.sin(2 * Math.PI * phase)),
  saw: (phase) => {
    let sum = 0;
    for (let n = 1; n <= 9; n++) sum += Math.sin(2 * Math.PI * phase * n) / n;
    return sum * 0.55;
  },
};

/** `[from, to]` glides between two values (exponentially, as pitch is heard). */
const glide = (value, x) =>
  Array.isArray(value) ? value[0] * (value[1] / value[0]) ** x : value;

export class Track {
  constructor(seconds, seed = 1) {
    this.data = new Float32Array(Math.ceil(seconds * RATE));
    this.random = createRandom(seed);
  }

  /** Adds `sample(t, x)` from `at`, with fade in and out; x goes from 0 to 1. */
  #add(at, length, { gain = 0.5, attack = 0.004, release = 0.03, decay = 0 }, sample) {
    const start = Math.round(at * RATE);
    const count = Math.round(length * RATE);
    for (let i = 0; i < count && start + i < this.data.length; i++) {
      const t = i / RATE;
      const edge = Math.min(1, t / attack, (length - t) / release);
      const fall = decay ? Math.exp(-t / decay) : 1;
      this.data[start + i] += sample(t, i / count) * gain * edge * fall;
    }
    return this;
  }

  /** A note. `freq` in Hz or [from, to]; `vibrato` and `tremolo` are [rate, depth]. */
  tone(at, length, { freq, wave = "sine", vibrato, tremolo, ...envelope }) {
    let phase = 0;
    return this.#add(at, length, envelope, (t, x) => {
      const bend = vibrato ? 1 + vibrato[1] * Math.sin(2 * Math.PI * vibrato[0] * t) : 1;
      phase += (glide(freq, x) * bend) / RATE;
      const swell = tremolo ? 1 - tremolo[1] * (0.5 + 0.5 * Math.sin(2 * Math.PI * tremolo[0] * t)) : 1;
      return WAVES[wave](phase) * swell;
    });
  }

  /** Bell: one sine bends the phase of another, less and less as it fades. */
  bell(at, length, { freq, ratio = 3.5, bright = 2.2, ...envelope }) {
    return this.#add(at, length, envelope, (t, x) => {
      const bend = bright * Math.exp(-6 * x) * Math.sin(2 * Math.PI * freq * ratio * t);
      return Math.sin(2 * Math.PI * freq * t + bend);
    });
  }

  /** Noise through a band-pass filter. `freq` in Hz or [from, to]. */
  noise(at, length, { freq, q = 1.2, ...envelope }) {
    let low = 0;
    let band = 0;
    return this.#add(at, length, envelope, (t, x) => {
      const f = 2 * Math.sin((Math.PI * Math.min(glide(freq, x), RATE / 7)) / RATE);
      low += f * band;
      band += f * (this.random() - low - band / q);
      return band;
    });
  }

  /** Random clicks, like static electricity. */
  crackle(at, length, { rate, ...envelope }) {
    let level = 0;
    let sign = 1;
    return this.#add(at, length, envelope, () => {
      if ((this.random() + 1) / 2 < rate / RATE) {
        level = 0.4 + 0.6 * Math.abs(this.random());
        sign = Math.sign(this.random()) || 1;
      }
      level *= 0.965;
      return level * sign * this.random();
    });
  }

  echo(delay, feedback, mix) {
    const offset = Math.round(delay * RATE);
    const wet = Float32Array.from(this.data);
    for (let i = offset; i < wet.length; i++) wet[i] += wet[i - offset] * feedback;
    for (let i = offset; i < wet.length; i++) this.data[i] += wet[i - offset] * mix;
    return this;
  }

  /** Peak at `peak`, silent end. */
  finish(peak = 0.7) {
    let max = 0;
    for (const value of this.data) max = Math.max(max, Math.abs(value));
    const fade = Math.round(0.08 * RATE);
    const { length } = this.data;
    return this.data.map((v, i) => (v / max) * peak * Math.min(1, (length - 1 - i) / fade));
  }
}

/** 16-bit mono WAV file. */
export function toWav(samples) {
  const buffer = Buffer.alloc(44 + samples.length * 2);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + samples.length * 2, 4);
  buffer.write("WAVEfmt ", 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(RATE, 24);
  buffer.writeUInt32LE(RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((value, i) => buffer.writeInt16LE(Math.round(value * 32767), 44 + i * 2));
  return buffer;
}
