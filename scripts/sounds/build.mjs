/**
 * Opening sound of each Pokédex → public/sounds/<dex>.mp3
 *
 *   npm run sounds        (needs ffmpeg on the PATH)
 *
 * The files are committed: run it again only after changing a sound. Times are
 * in seconds and follow the animations in src/app/styles/dex.css.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toWav, Track } from "./synth.mjs";

const OUT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../public/sounds");

const SOUNDS = {
  /** Three beeps with the lights, the hinge, and the screen warbling on. */
  kanto: () =>
    new Track(1.7, 1)
      .tone(0, 0.075, { freq: [1290, 1245], wave: "square", gain: 0.42 })
      .tone(0.11, 0.075, { freq: [1625, 1568], wave: "square", gain: 0.42 })
      .tone(0.22, 0.1, { freq: [2050, 1976], wave: "square", gain: 0.42 })
      .noise(0.4, 0.03, { freq: 2600, q: 2, gain: 1.1, attack: 0.001, decay: 0.008 })
      .tone(0.4, 0.13, { freq: [190, 70], gain: 0.8, attack: 0.002, decay: 0.05 })
      .noise(0.43, 0.5, { freq: [500, 1900], q: 1.6, gain: 0.13, attack: 0.2, release: 0.22 })
      .tone(0.76, 0.34, { freq: 1760, wave: "square", vibrato: [27, 0.17], gain: 0.2, release: 0.06 })
      .tone(1.14, 0.07, { freq: 2093, wave: "square", gain: 0.34 })
      .tone(1.23, 0.2, { freq: 2794, wave: "square", gain: 0.34, decay: 0.08 })
      .echo(0.09, 0.25, 0.16),

  /** The gem glints, the lid lifts and two crystal notes light the screens. */
  sinnoh: () =>
    new Track(2.4, 2)
      .bell(0, 0.5, { freq: 3136, gain: 0.16, decay: 0.12 })
      .bell(0.07, 0.5, { freq: 4186, gain: 0.13, decay: 0.12 })
      .noise(0.38, 0.02, { freq: 3400, q: 2, gain: 0.75, attack: 0.001, decay: 0.006 })
      .tone(0.38, 0.1, { freq: [240, 120], gain: 0.3, attack: 0.002, decay: 0.04 })
      .noise(0.4, 0.55, { freq: [900, 2600], q: 1.4, gain: 0.08, attack: 0.25, release: 0.25 })
      .bell(0.78, 1.3, { freq: 1318.5, gain: 0.5, decay: 0.34 })
      .tone(0.78, 1.2, { freq: 659.3, gain: 0.16, decay: 0.3 })
      .bell(0.94, 1.4, { freq: 1975.5, gain: 0.5, decay: 0.42 })
      .tone(0.94, 1.3, { freq: 987.8, gain: 0.16, decay: 0.36 })
      .echo(0.13, 0.42, 0.24),

  /** Eyes pop open, static crackles, two happy chirps, and it zooms in. */
  rotom: () =>
    new Track(1.75, 3)
      .tone(0.12, 0.07, { freq: [320, 980], gain: 0.4, release: 0.02 })
      .tone(0.4, 0.46, { freq: [96, 132], wave: "saw", vibrato: [31, 0.09], tremolo: [47, 0.75], gain: 0.3, release: 0.08 })
      .crackle(0.38, 0.52, { rate: 210, gain: 0.95, release: 0.1 })
      .tone(0.5, 0.12, { freq: [720, 1350], wave: "square", vibrato: [38, 0.05], gain: 0.36 })
      .tone(0.66, 0.17, { freq: [980, 2050], wave: "square", vibrato: [38, 0.05], gain: 0.36, release: 0.05 })
      .tone(0.88, 0.12, { freq: [170, 75], gain: 0.75, attack: 0.002, decay: 0.05 })
      .noise(0.98, 0.52, { freq: [350, 4200], q: 1.5, gain: 0.3, attack: 0.3, release: 0.16 })
      .tone(1, 0.5, { freq: [330, 1320], wave: "triangle", vibrato: [24, 0.03], gain: 0.22, attack: 0.2, release: 0.12 })
      .crackle(1.3, 0.25, { rate: 120, gain: 0.35, release: 0.15 })
      .echo(0.07, 0.3, 0.14),

  /** Powers up, the shutter slides, a scan passes and a soft chord stays. */
  ultra: () =>
    new Track(2.6, 4)
      .tone(0.04, 0.62, { freq: [82, 494], wave: "saw", gain: 0.2, attack: 0.12, release: 0.2 })
      .tone(0.04, 0.62, { freq: [83, 501], wave: "saw", gain: 0.2, attack: 0.12, release: 0.2 })
      .noise(0.47, 0.85, { freq: [260, 3400], q: 2.4, gain: 0.26, attack: 0.3, release: 0.4 })
      .tone(0.47, 0.05, { freq: [420, 210], wave: "square", gain: 0.3, attack: 0.002, decay: 0.02 })
      .tone(0.72, 0.74, { freq: [2350, 1175], tremolo: [34, 0.7], gain: 0.13, attack: 0.08, release: 0.25 })
      .bell(1.12, 1.4, { freq: 880, ratio: 2, bright: 1.1, gain: 0.32, decay: 0.45 })
      .bell(1.18, 1.35, { freq: 1318.5, ratio: 2, bright: 1.1, gain: 0.3, decay: 0.45 })
      .bell(1.24, 1.3, { freq: 1975.5, ratio: 2, bright: 1.1, gain: 0.26, decay: 0.5 })
      .echo(0.17, 0.45, 0.26),
};

mkdirSync(OUT_DIR, { recursive: true });
for (const [dex, compose] of Object.entries(SOUNDS)) {
  execFileSync(
    "ffmpeg",
    ["-y", "-loglevel", "error", "-i", "pipe:0", "-map_metadata", "-1", "-b:a", "96k", path.join(OUT_DIR, `${dex}.mp3`)],
    { input: toWav(compose().finish()) },
  );
  console.log(`public/sounds/${dex}.mp3`);
}
