import Link from "next/link";
import type { ComponentProps } from "react";
import type { ChampionsPokemon } from "@/lib/data/champions";

type ChampionsLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  pokemon: Pick<ChampionsPokemon, "slug">;
  tab?: string;
};

/** Link to a Pokémon's page in the Champions section. */
export function ChampionsLink({ pokemon, tab, ...props }: ChampionsLinkProps) {
  return (
    <Link
      href={`/champions/pokemon/${pokemon.slug}${tab ? `?tab=${tab}` : ""}`}
      transitionTypes={["nav-forward"]}
      {...props}
    />
  );
}
