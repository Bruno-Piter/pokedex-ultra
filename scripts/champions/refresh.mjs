/**
 * Keeps the Pokémon Champions data up to date in production builds (Vercel).
 *
 * On the 1st and the 16th a cron job (vercel.json) asks for a new deploy, and
 * its build collects the data here. The other builds only reuse the newest
 * copy: the repository's, the one kept in the build cache or the one on the
 * live site. If collecting fails or takes too long, that copy is used, so the
 * deploy never depends on the sources being online.
 *
 * Runs after build-data.mjs, whose catalog build.mjs needs. Outside of
 * production builds it does nothing: use `npm run champions:build`.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "./http.mjs";
import { isStale, rankCopies } from "./schedule.mjs";

// Vercel stops builds at 45 minutes.
const TIME_LIMIT_MS = 30 * 60_000;
const HASHED_FILES = ["dex.json", "meta.json", "teams.json"];
const FILES = [...HASHED_FILES, "roster.json", "version.json"];

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const REPOSITORY = path.join(ROOT, "data", "champions");
const PUBLIC = path.join(ROOT, "public", "data", "champions");
const CACHE = path.join(ROOT, ".next", "cache", "champions-data");
const LATEST = path.join(CACHE, "latest");
const COLLECTED = path.join(CACHE, "collected");

const fromFolder = (dir) => (file) => readFile(path.join(dir, file), "utf8");
const fromSite = (host) => (file) => fetchText(`https://${host}/data/champions/${file}`);

async function describeCopy(from, read) {
  const version = await read("version.json").then(JSON.parse).catch(() => null);
  return { from, read, version };
}

/** Puts a copy in data/champions, once all of it was read and is intact. */
async function adopt({ read, version }) {
  const contents = await Promise.all(FILES.map(read));
  const hash = createHash("sha1");
  HASHED_FILES.forEach((_, index) => hash.update(contents[index]));
  if (hash.digest("hex").slice(0, 12) !== version.version) throw new Error("the files don't match");
  await Promise.all(FILES.map((file, index) => writeFile(path.join(REPOSITORY, file), contents[index])));
}

async function adoptNewest(copies) {
  for (const copy of copies) {
    try {
      if (copy.from !== "repository") await adopt(copy);
      console.log(`Champions data: ${copy.from} copy from ${copy.version.generatedAt}.`);
      return copy.version;
    } catch (error) {
      console.warn(`Champions data: can't use the ${copy.from} copy (${error.message}).`);
    }
  }
  throw new Error("No usable copy of the Champions data.");
}

function collect() {
  return new Promise((resolve, reject) => {
    const script = path.join(HERE, "build.mjs");
    const child = spawn(process.execPath, [script, "--out", COLLECTED], {
      stdio: "inherit",
      timeout: TIME_LIMIT_MS,
    });
    child.on("error", reject);
    child.on("exit", (code, signal) =>
      code === 0 ? resolve() : reject(new Error(signal ? "took too long" : `exit code ${code}`)),
    );
  });
}

async function main() {
  const repository = await describeCopy("repository", fromFolder(REPOSITORY));
  const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const copies = await Promise.all([
    repository,
    describeCopy("cached", fromFolder(LATEST)),
    ...(site ? [describeCopy("live", fromSite(site))] : []),
  ]);
  const current = await adoptNewest(rankCopies(copies, repository.version.schema));

  if (isStale(current, new Date())) {
    console.log("Champions data: collecting a new copy...");
    try {
      await rm(COLLECTED, { recursive: true, force: true });
      await collect();
      await adopt(await describeCopy("new", fromFolder(COLLECTED)));
      console.log("Champions data: updated.");
    } catch (error) {
      console.warn(`Champions data: not updated (${error.message}). Using the previous copy.`);
    }
  }

  await mkdir(LATEST, { recursive: true });
  for (const dir of [LATEST, PUBLIC]) await cp(REPOSITORY, dir, { recursive: true });
}

if (process.env.VERCEL_ENV === "production") await main();
