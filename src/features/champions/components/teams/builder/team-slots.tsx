import { Plus } from "lucide-react";
import type { ChampionsData } from "@/lib/data/champions";
import { getShownForm, LineupAvatar } from "@/features/champions/components/team-lineup";
import { TEAM_SIZE, toTeamSet, type MySet } from "@/features/champions/utils/team-builder";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: { team: "Pokémon of the team", add: "Add a Pokémon" },
  pt: { team: "Pokémon do time", add: "Adicionar um Pokémon" },
  ja: { team: "チームのポケモン", add: "ポケモンを追加" },
});

type TeamSlotsProps = {
  data: ChampionsData;
  sets: readonly MySet[];
  /** Species being edited. */
  selected: string | undefined;
  onSelect: (species: string) => void;
  onAdd: () => void;
};

/** The six places of a team: tap a Pokémon to edit it, or an empty one to fill it. */
export function TeamSlots({ data, sets, selected, onSelect, onAdd }: TeamSlotsProps) {
  const t = useText(TEXT);
  return (
    <ul aria-label={t.team} className="grid grid-cols-6 gap-1.5 sm:gap-3 lg:max-w-2xl">
      {sets.map((set) => {
        const shown = toTeamSet(set, data);
        const active = set.species === selected;
        return (
          <li key={set.species} className="min-w-0">
            <button
              type="button"
              onClick={() => onSelect(set.species)}
              aria-pressed={active}
              className="flex w-full flex-col items-center gap-2 rounded-2xl py-1 outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95"
            >
              <LineupAvatar
                set={shown}
                data={data}
                highlight={active}
                className={cn("max-w-18 transition-opacity", !active && "opacity-70")}
              />
              <span
                aria-hidden
                className={cn(
                  "w-full truncate text-center text-xs leading-tight max-sm:hidden",
                  active ? "font-bold" : "text-muted-foreground",
                )}
              >
                {getShownForm(shown, data)?.name}
              </span>
            </button>
          </li>
        );
      })}
      {Array.from({ length: TEAM_SIZE - sets.length }).map((_, index) => (
        <li key={index} className="min-w-0">
          <button
            type="button"
            onClick={onAdd}
            aria-label={t.add}
            // One button is enough for the keyboard and screen readers.
            tabIndex={index === 0 ? undefined : -1}
            aria-hidden={index > 0}
            className="flex w-full justify-center rounded-2xl py-1 outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95"
          >
            <span
              className={cn(
                "flex aspect-square w-full max-w-18 items-center justify-center rounded-full border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary",
                index === 0 && "border-primary/60 text-primary",
              )}
            >
              <Plus className="size-5" />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
