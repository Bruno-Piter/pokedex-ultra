import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, getTheme, THEMES } from "./theme";

const css = readFileSync("src/app/styles/themes.css", "utf8");

/** Custom properties of a theme, from every block that names it. */
function readTokens(id: string): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selector.includes(`[data-theme="${id}"]`)) continue;
    for (const [, name, value] of body.matchAll(/(--[\w-]+|color-scheme):\s*([^;]+);/g)) {
      tokens[name] = value;
    }
  }
  return tokens;
}

/** Relative luminance of `#rrggbb` or `oklch(l c h)`. */
function luminance(color: string): number {
  const weigh = (rgb: number[]) => 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  if (color.startsWith("#")) {
    const channels = color.slice(1).match(/../g)!.map((hex) => parseInt(hex, 16) / 255);
    return weigh(channels.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)));
  }
  const [l, c, h] = color.match(/[\d.]+/g)!.map(Number);
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
  return weigh(linear.map((value) => Math.min(1, Math.max(0, value))));
}

function contrast(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

const READABLE = [
  ["--foreground", "--background"],
  ["--foreground", "--card"],
  ["--muted-foreground", "--background"],
  ["--muted-foreground", "--card"],
  ["--muted-foreground", "--muted"],
  ["--primary-foreground", "--primary"],
  ["--accent-foreground", "--accent"],
  ["--secondary-foreground", "--secondary"],
];

describe.each(THEMES.map((theme) => [theme.id, theme] as const))("theme %s", (id, theme) => {
  const tokens = readTokens(id);
  const resolve = (name: string): string =>
    tokens[name].startsWith("var(") ? resolve(tokens[name].slice(4, -1)) : tokens[name];

  it("repeats the background of the stylesheet", () => {
    expect(tokens["--background"]).toBe(theme.background);
  });

  it("has an opening sound", () => {
    expect(existsSync(`public/sounds/${id}.mp3`)).toBe(true);
  });

  it("keeps the browser's own dark mode away", () => {
    expect(tokens["color-scheme"]).toBe(`only ${theme.scheme}`);
  });

  it.each(READABLE)("%s is readable on %s", (text, surface) => {
    expect(contrast(resolve(text), resolve(surface))).toBeGreaterThanOrEqual(4.5);
  });
});

it("falls back to the default theme", () => {
  expect(getTheme("dark").id).toBe(DEFAULT_THEME);
});
