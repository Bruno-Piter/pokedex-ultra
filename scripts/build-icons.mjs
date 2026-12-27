/**
 * Draws every app icon from one vector Poké Ball (`npm run icons`).
 *
 *   app/icon.svg, favicon.ico      browser tabs
 *   app/apple-icon.png             iOS (opaque; the system rounds the corners)
 *   icons/pokeball-{192,512}.png   transparent, used as they are
 *   icons/maskable-{192,512}.png   Android: cropped to the launcher's shape
 *   icons/monochrome-512.png       Android themed icons (only the alpha counts)
 *   android/…/icon_*.png           the same, for the Android app
 *
 * The maskable background is exactly the manifest's background_color. On the
 * splash screen the crop then disappears and only the Poké Ball is left.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = path.join(ROOT, "src", "app");
const ICONS = path.join(ROOT, "public", "icons");
const ANDROID = path.join(ROOT, "android", "app", "src", "main", "res", "drawable-nodpi");

/** Same value as BRAND_BACKGROUND in src/lib/theme.ts. */
const BACKGROUND = "#0d0c1f";

/** Same shapes as src/components/brand/pokeball.tsx, on a 100×100 canvas. */
const TOP = "M50 2a48 48 0 0 1 47.8 43.6H71.2a21.7 21.7 0 0 0-42.4 0H2.2A48 48 0 0 1 50 2Z";
const BOTTOM = "M97.8 54.4a48 48 0 0 1-95.6 0h26.6a21.7 21.7 0 0 0 42.4 0Z";
const GLOSS =
  "M14.5 33.5A39 39 0 0 1 41 11.6c1.9-.5 2.7 1.9.9 2.7a47 47 0 0 0-23.2 21c-1.3 2.3-5.1.8-4.2-1.8Z";

const GRADIENTS = `
  <linearGradient id="t" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#ff7a6b"/><stop offset=".45" stop-color="#ff3355"/><stop offset="1" stop-color="#c90f4b"/></linearGradient>
  <linearGradient id="b" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9bdf0"/></linearGradient>
  <radialGradient id="l" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#d8fbff"/><stop offset=".4" stop-color="#4fdcff"/><stop offset="1" stop-color="#1668f0"/></radialGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#6a5cff" stop-opacity=".6"/><stop offset=".72" stop-color="#6a5cff" stop-opacity=".22"/><stop offset="1" stop-color="#6a5cff" stop-opacity="0"/></radialGradient>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2370"/><stop offset="1" stop-color="${BACKGROUND}"/></linearGradient>`;

const BALL = `<path fill="url(#t)" d="${TOP}"/><path fill="url(#b)" d="${BOTTOM}"/><path fill="#fff" fill-opacity=".4" d="${GLOSS}"/><circle cx="50" cy="50" r="15.6" fill="url(#l)"/><circle cx="44.8" cy="44.4" r="3.8" fill="#fff" fill-opacity=".92"/>`;
const SILHOUETTE = `<path fill="#fff" d="${TOP}"/><path fill="#fff" fill-opacity=".55" d="${BOTTOM}"/><circle cx="50" cy="50" r="15.6" fill="#fff"/>`;

/** `scale`: diameter of the ball relative to the canvas. */
function svg({ scale = 1, backdrop = "", drawing = BALL }) {
  const offset = 50 * (1 - scale);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>${GRADIENTS}</defs>${backdrop}<g transform="translate(${offset} ${offset}) scale(${scale})">${drawing}</g></svg>`;
}

const png = (source, size) =>
  sharp(Buffer.from(source), { density: (72 * size) / 100 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

/** ICO container with PNG images inside. */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map(({ data }) => data)]);
}

const plain = svg({});
// Android keeps the central 80% circle: 62% leaves room around the ball, and
// the glow fades out before the crop, so the edge is always the flat color.
const maskable = svg({
  scale: 0.62,
  backdrop: `<rect width="100" height="100" fill="${BACKGROUND}"/><circle cx="50" cy="50" r="39" fill="url(#glow)"/>`,
});
const monochrome = svg({ scale: 0.62, drawing: SILHOUETTE });
// The Android app's icon keeps the central 66%.
const androidFront = svg({
  scale: 0.5,
  backdrop: `<circle cx="50" cy="50" r="32" fill="url(#glow)"/>`,
});
const androidMonochrome = svg({ scale: 0.5, drawing: SILHOUETTE });
const apple = svg({
  scale: 0.72,
  backdrop: `<rect width="100" height="100" fill="url(#bg)"/><circle cx="50" cy="50" r="48" fill="url(#glow)"/>`,
});

await Promise.all([ICONS, ANDROID].map((dir) => mkdir(dir, { recursive: true })));
const favicon = await Promise.all(
  [16, 32, 48].map(async (size) => ({ size, data: await png(plain, size) })),
);
await Promise.all([
  writeFile(path.join(APP, "icon.svg"), plain),
  writeFile(path.join(APP, "favicon.ico"), ico(favicon)),
  writeFile(path.join(APP, "apple-icon.png"), await png(apple, 180)),
  ...[192, 512].flatMap((size) => [
    png(plain, size).then((data) => writeFile(path.join(ICONS, `pokeball-${size}.png`), data)),
    png(maskable, size).then((data) => writeFile(path.join(ICONS, `maskable-${size}.png`), data)),
  ]),
  png(monochrome, 512).then((data) => writeFile(path.join(ICONS, "monochrome-512.png"), data)),
  writeFile(path.join(ANDROID, "icon_front.png"), await png(androidFront, 432)),
  writeFile(path.join(ANDROID, "icon_monochrome.png"), await png(androidMonochrome, 432)),
]);
console.log("Icons written to src/app, public/icons and android.");
