import { spawnSync } from "node:child_process";
import { createSerwistRoute } from "@serwist/turbopack";
import { OFFLINE_PAGES, offlineCopy } from "@/lib/offline-pages";

const revision =
  spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" }).stdout?.trim() ||
  crypto.randomUUID();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } =
  createSerwistRoute({
    swSrc: "src/app/sw.ts",
    additionalPrecacheEntries: ["/~offline", ...OFFLINE_PAGES.map(offlineCopy)].map((url) => ({
      url,
      revision,
    })),
    // Pokédex data is cached at runtime under its versioned URL (?v=…);
    // precaching the unversioned copy would download it twice.
    globIgnores: ["public/data/**"],
    useNativeEsbuild: true,
  });
