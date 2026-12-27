"use client";

import { createStoredChoice } from "@/lib/stored-choice";

export type CatalogLayout = "cards" | "table";

/** How the Pokédex list is shown; remembered between visits. */
export const useCatalogLayout = createStoredChoice<CatalogLayout>(
  "pokedex-catalog-layout",
  ["cards", "table"],
  "cards",
);
