/// <reference no-default-lib="true" />
/// <reference lib="esnext" />
/// <reference lib="webworker" />
import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, RuntimeCaching, SerwistGlobalConfig } from "serwist";
import {
  CacheableResponsePlugin,
  CacheFirst,
  ExpirationPlugin,
  NetworkFirst,
  Serwist,
  StaleWhileRevalidate,
} from "serwist";
import { OFFLINE_PAGES, offlineCopy } from "../lib/offline-pages";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const DAY = 24 * 60 * 60;
/** Champions data refreshed twice a month (see src/lib/data/champions.ts). */
const CHAMPIONS_BRANCH = "/Bruno-Piter/pokedex-ultra/champions-data/";

/**
 * App-specific caching, checked before Serwist's defaults:
 * - PokéAPI responses and sprites never change → cache-first, so Pokémon you
 *   have opened load instantly and work offline.
 * - /data/*.json URLs carry a content hash (?v=…) → safe to cache-first.
 * - Champions data lives in folders named after a content hash → cache-first
 *   too. Which folder is the newest is answered from the cache and checked in
 *   the background, so opening the app never waits for it.
 * - Ranked battle numbers change every day → network first.
 * The default rules cap caches at 32–64 entries, far too small for a Pokédex.
 */
const pokedexCache: RuntimeCaching[] = [
  {
    matcher: ({ url }) => url.origin === "https://pokeapi.co" && url.pathname.startsWith("/api/"),
    handler: new CacheFirst({
      cacheName: "pokeapi",
      plugins: [
        new CacheableResponsePlugin({ statuses: [200] }),
        new ExpirationPlugin({
          maxEntries: 800,
          maxAgeSeconds: 30 * DAY,
          purgeOnQuotaError: true,
        }),
      ],
    }),
  },
  {
    matcher: ({ url }) =>
      url.origin === "https://raw.githubusercontent.com" &&
      url.pathname.startsWith("/PokeAPI/sprites/"),
    handler: new CacheFirst({
      cacheName: "pokemon-sprites",
      plugins: [
        new CacheableResponsePlugin({ statuses: [0, 200] }),
        new ExpirationPlugin({
          maxEntries: 2500,
          maxAgeSeconds: 60 * DAY,
          purgeOnQuotaError: true,
        }),
      ],
    }),
  },
  {
    matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname === "/_next/image",
    handler: new CacheFirst({
      cacheName: "next-image-sprites",
      plugins: [
        new CacheableResponsePlugin({ statuses: [200] }),
        new ExpirationPlugin({
          maxEntries: 2000,
          maxAgeSeconds: 30 * DAY,
          purgeOnQuotaError: true,
        }),
      ],
    }),
  },
  {
    matcher: ({ url, sameOrigin }) =>
      sameOrigin && url.pathname.startsWith("/data/") && url.searchParams.has("v"),
    handler: new CacheFirst({
      cacheName: "pokedex-data",
      plugins: [
        new CacheableResponsePlugin({ statuses: [200] }),
        // Two versions of the five files; older ones leave as deploys add new URLs.
        new ExpirationPlugin({ maxEntries: 10, purgeOnQuotaError: true }),
      ],
    }),
  },
  {
    matcher: ({ url }) =>
      url.origin === "https://raw.githubusercontent.com" &&
      url.pathname === `${CHAMPIONS_BRANCH}version.json`,
    handler: new StaleWhileRevalidate({
      cacheName: "champions-version",
      plugins: [new CacheableResponsePlugin({ statuses: [200] })],
    }),
  },
  {
    matcher: ({ url }) =>
      url.origin === "https://raw.githubusercontent.com" &&
      url.pathname.startsWith(CHAMPIONS_BRANCH),
    handler: new CacheFirst({
      cacheName: "champions-data",
      plugins: [
        new CacheableResponsePlugin({ statuses: [200] }),
        new ExpirationPlugin({ maxEntries: 6, purgeOnQuotaError: true }),
      ],
    }),
  },
  {
    matcher: ({ url }) =>
      url.origin === "https://championsbattledata.com" && url.pathname.startsWith("/api/"),
    handler: new NetworkFirst({
      cacheName: "champions-ranked",
      networkTimeoutSeconds: 5,
      plugins: [
        new CacheableResponsePlugin({ statuses: [200] }),
        new ExpirationPlugin({ maxEntries: 120, maxAgeSeconds: 7 * DAY, purgeOnQuotaError: true }),
      ],
    }),
  },
];

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [...pokedexCache, ...defaultCache],
  fallbacks: {
    entries: [
      ...OFFLINE_PAGES.map((path) => ({
        url: offlineCopy(path),
        matcher: ({ request }: { request: Request }) =>
          request.destination === "document" && new URL(request.url).pathname === path,
      })),
      {
        url: "/~offline",
        matcher({ request }) {
          return request.destination === "document";
        },
      },
    ],
  },
});

serwist.addEventListeners();
