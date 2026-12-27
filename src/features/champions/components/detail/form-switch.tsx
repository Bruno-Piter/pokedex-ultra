import { useMemo } from "react";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { ChampionsLink } from "@/features/champions/components/champions-link";
import { cn } from "@/lib/utils";

/** "Mega X" for Mega Charizard X, "Regular" for Charizard itself. */
export function getFormLabel(form: ChampionsPokemon, baseName: string): string {
  const label = form.name.replace(baseName, "").replace(/[\s()]+/g, " ").trim();
  return label || "Regular";
}

/** Links to the other forms of a Pokémon, inside its hero. */
export function FormSwitch({
  data,
  pokemon,
  tab,
}: {
  data: ChampionsData;
  pokemon: ChampionsPokemon;
  tab: string;
}) {
  const forms = useMemo(
    () =>
      [...data.byId.values()]
        .filter((form) => form.species === pokemon.species && form.kind !== "cosmetic")
        .sort((a, b) => Number(b.id === b.species) - Number(a.id === a.species)),
    [data, pokemon.species],
  );
  if (forms.length < 2) return null;

  return (
    <nav aria-label="Forms" className="mt-3.5 flex justify-center">
      <ul className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full bg-black/40 p-1">
        {forms.map((form) => {
          const active = form.id === pokemon.id;
          return (
            <li key={form.id} className="shrink-0">
              <ChampionsLink
                pokemon={form}
                tab={tab === "overview" ? undefined : tab}
                replace
                scroll={false}
                transitionTypes={[]}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-8 items-center rounded-full px-3.5 text-xs font-bold whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-white",
                  active ? "bg-white text-black" : "text-white hover:bg-white/15",
                )}
              >
                {getFormLabel(form, forms[0].name)}
              </ChampionsLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
