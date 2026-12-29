"use client";

import { useGameText } from "@/features/pokemon/hooks/use-game-text";
import type { ChampionsAbility, ChampionsData } from "@/lib/data/champions";
import { DataPage } from "@/features/champions/components/data/data-page";
import { PokemonAvatar } from "@/features/champions/components/pokemon-tile";
import { SortSelect } from "@/features/champions/components/sort-select";
import { abilitiesView } from "@/features/champions/state/data-lists";
import { openEntry } from "@/features/champions/state/entry-sheet";
import { filterAbilities, type AbilitySort } from "@/features/champions/utils/data-lists";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    page: {
      tabTitle: "Champions Abilities",
      heading: "Abilities in Pokémon Champions",
      noun: "abilities",
      search: "Search abilities",
      empty: "No abilities found",
    },
    mostUsed: "Most used",
    name: "Name",
  },
  pt: {
    page: {
      tabTitle: "Habilidades do Champions",
      heading: "Habilidades no Pokémon Champions",
      noun: "habilidades",
      search: "Buscar habilidades",
      empty: "Nenhuma habilidade encontrada",
    },
    mostUsed: "Mais usadas",
    name: "Nome",
  },
  ja: {
    page: {
      tabTitle: "チャンピオンズの特性",
      heading: "ポケモンチャンピオンズの特性",
      noun: "個の特性",
      search: "特性を検索",
      empty: "特性が見つかりません",
    },
    mostUsed: "使用率",
    name: "名前",
  },
});

const SHOWN_USERS = 3;

/** Pokémon that bring the ability the most, or any that have it. */
function getUsers(ability: ChampionsAbility, data: ChampionsData) {
  const users = (data.abilityUsage.get(ability.id)?.users ?? []).flatMap(
    ({ id }) => data.byId.get(id) ?? [],
  );
  const holders = data.list.filter(
    (pokemon) => pokemon.abilities.includes(ability.id) && !users.includes(pokemon),
  );
  return [...users, ...holders].slice(0, SHOWN_USERS);
}

function AbilityRow({ ability, data }: { ability: ChampionsAbility; data: ChampionsData }) {
  const translate = useGameText();
  return (
    <button
      type="button"
      onClick={() => openEntry("ability", ability.id)}
      className="glass-panel flex size-full items-center gap-3 rounded-2xl px-3.5 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring"
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">{ability.name}</span>
        <span className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted-foreground">
          {translate(ability.description)}
        </span>
      </span>
      <span className="flex shrink-0 -space-x-2.5">
        {getUsers(ability, data).map((pokemon) => (
          <PokemonAvatar
            key={pokemon.id}
            pokemon={pokemon}
            className="size-9 ring-2 ring-card"
          />
        ))}
      </span>
    </button>
  );
}

export function AbilitiesView() {
  const t = useText(TEXT);
  const filters = abilitiesView.use();
  const sorts: { value: AbilitySort; label: string }[] = [
    { value: "usage", label: t.mostUsed },
    { value: "name", label: t.name },
  ];
  return (
    <DataPage
      text={t.page}
      search={filters.search}
      onSearch={(search) => abilitiesView.set({ search })}
      onReset={abilitiesView.reset}
      sort={
        <SortSelect
          options={sorts}
          value={filters.sort}
          onChange={(sort) => abilitiesView.set({ sort })}
        />
      }
      getItems={(data) => filterAbilities(data, filters)}
      renderItem={(ability, data) => <AbilityRow ability={ability} data={data} />}
      rowHeight={80}
      signature={JSON.stringify(filters)}
      scroll={abilitiesView.scroll}
    />
  );
}
