import { keepPreviousData, queryOptions, type QueryClient } from "@tanstack/react-query";
import { fetchCatalog } from "@/lib/data/catalog";
import { fetchDetails, fetchMoveFacts } from "@/lib/data/details";
import { fetchGameText, type GameNames, type TranslatedLanguage } from "@/lib/data/game-text";
import { fetchMovesIndex } from "@/lib/data/moves";
import { fetchVoiceEntries } from "@/lib/data/voice";
import type { Language } from "@/lib/i18n/language";
import {
  getEvolutionChain,
  getPokemon,
  getPokemonSpecies,
} from "@/features/pokemon/api/pokemon.api";

/**
 * Query definitions shared by hooks, prefetching and `ensureQueryData`.
 * Static data (catalog, moves, voice, texts) never goes stale; PokéAPI resources are
 * effectively immutable too, so nothing refetches in the background.
 */
export const queryKeys = {
  catalog: (names: Language) => ["data", "catalog", names] as const,
  movesIndex: (names: Language) => ["data", "moves", names] as const,
  voice: (language: Language) => ["data", "voice", language] as const,
  gameText: (language: TranslatedLanguage) => ["data", "text", language] as const,
  details: (language: Language) => ["data", "details", language] as const,
  moveFacts: ["data", "move-facts"] as const,
  pokemon: (idOrName: string | number) =>
    ["pokeapi", "pokemon", String(idOrName).toLowerCase()] as const,
  species: (id: number) => ["pokeapi", "species", id] as const,
  evolutionChain: (id: number) => ["pokeapi", "evolution-chain", id] as const,
};

/** Portuguese shares the data in English: Brazil uses the English names. */
export function namesLanguage(language: Language): "en" | "ja" {
  return language === "ja" ? "ja" : "en";
}

/** Names go into the data as it loads, so lists, searches and sorting use them. */
export async function loadNames(
  client: QueryClient,
  language: Language,
): Promise<GameNames | undefined> {
  if (language !== "ja") return undefined;
  try {
    return (await client.ensureQueryData(gameTextQuery(language))).names;
  } catch {
    // English names are better than no Pokédex.
    return undefined;
  }
}

export function catalogQuery(language: Language) {
  const names = namesLanguage(language);
  return queryOptions({
    queryKey: queryKeys.catalog(names),
    queryFn: ({ client, signal }) => fetchCatalog(loadNames(client, names), signal),
    // Changing the language keeps the page as it is until the new names arrive.
    placeholderData: keepPreviousData,
    staleTime: Infinity,
    gcTime: Infinity,
    // Maps/Sets inside: skip deep structural comparison.
    structuralSharing: false,
  });
}

export function movesIndexQuery(language: Language) {
  const names = namesLanguage(language);
  return queryOptions({
    queryKey: queryKeys.movesIndex(names),
    queryFn: ({ client, signal }) => fetchMovesIndex(loadNames(client, names), signal),
    placeholderData: keepPreviousData,
    staleTime: Infinity,
    gcTime: Infinity,
    structuralSharing: false,
  });
}

export function voiceQuery(language: Language) {
  return queryOptions({
    queryKey: queryKeys.voice(language),
    queryFn: ({ signal }) => fetchVoiceEntries(language, signal),
    staleTime: Infinity,
    gcTime: Infinity,
    structuralSharing: false,
  });
}

export function gameTextQuery(language: TranslatedLanguage) {
  return queryOptions({
    queryKey: queryKeys.gameText(language),
    queryFn: ({ signal }) => fetchGameText(language, signal),
    staleTime: Infinity,
    gcTime: Infinity,
    structuralSharing: false,
  });
}

export function detailsQuery(language: Language) {
  return queryOptions({
    queryKey: queryKeys.details(language),
    queryFn: ({ signal }) => fetchDetails(language, signal),
    staleTime: Infinity,
    gcTime: Infinity,
    structuralSharing: false,
  });
}

export function moveFactsQuery() {
  return queryOptions({
    queryKey: queryKeys.moveFacts,
    queryFn: ({ signal }) => fetchMoveFacts(signal),
    staleTime: Infinity,
    gcTime: Infinity,
    structuralSharing: false,
  });
}

export function pokemonQuery(idOrName: string | number) {
  return queryOptions({
    queryKey: queryKeys.pokemon(idOrName),
    queryFn: ({ signal }) => getPokemon(idOrName, signal),
    structuralSharing: false,
  });
}

export function speciesQuery(id: number) {
  return queryOptions({
    queryKey: queryKeys.species(id),
    queryFn: ({ signal }) => getPokemonSpecies(id, signal),
  });
}

export function evolutionChainQuery(id: number) {
  return queryOptions({
    queryKey: queryKeys.evolutionChain(id),
    queryFn: ({ signal }) => getEvolutionChain(id, signal),
  });
}
