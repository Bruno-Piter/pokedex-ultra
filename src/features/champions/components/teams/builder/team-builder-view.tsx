"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { BackButton } from "@/components/layout/back-button";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose } from "@/components/ui/sheet";
import { ChampionsPage } from "@/features/champions/components/champions-page";
import { SetEditor } from "@/features/champions/components/teams/builder/set-editor";
import { TeamSlots } from "@/features/champions/components/teams/builder/team-slots";
import { PokemonPicker } from "@/features/champions/components/teams/pokemon-picker";
import { createTeam, deleteTeam, saveTeam, useMyTeams } from "@/features/champions/state/my-teams";
import {
  createSet,
  getRepeatedItems,
  keepKnown,
  TEAM_SIZE,
  type MyTeam,
} from "@/features/champions/utils/team-builder";
import { useBackNavigation } from "@/hooks/use-back-navigation";
import type { ChampionsData } from "@/lib/data/champions";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    title: "Team builder",
    name: "Team name",
    unnamed: "Unnamed team",
    saved: "Everything is saved on this device as you go.",
    delete: "Delete team",
    deleteTitle: "Delete this team?",
    deleteHint: "It can't be recovered.",
    cancel: "Cancel",
    empty: "Start with a Pokémon",
    emptyHint: "Pick up to six, then choose the item, moves, ability and nature of each one.",
    add: "Add a Pokémon",
    addHint: "Most used in tournaments first.",
    nobody: "No Pokémon found.",
    missing: "Team not found",
    missingHint: "It may have been deleted, or built on another device.",
  },
  pt: {
    title: "Montador de times",
    name: "Nome do time",
    unnamed: "Time sem nome",
    saved: "Tudo é salvo neste aparelho enquanto você monta.",
    delete: "Apagar time",
    deleteTitle: "Apagar este time?",
    deleteHint: "Não dá para recuperar depois.",
    cancel: "Cancelar",
    empty: "Comece por um Pokémon",
    emptyHint: "Escolha até seis e defina o item, os golpes, a habilidade e a natureza de cada um.",
    add: "Adicionar um Pokémon",
    addHint: "Primeiro os mais usados em torneios.",
    nobody: "Nenhum Pokémon encontrado.",
    missing: "Time não encontrado",
    missingHint: "Ele pode ter sido apagado ou montado em outro aparelho.",
  },
  ja: {
    title: "チーム作り",
    name: "チーム名",
    unnamed: "名前のないチーム",
    saved: "変更はすべて、この端末に自動で保存されます。",
    delete: "チームを削除",
    deleteTitle: "このチームを削除しますか？",
    deleteHint: "元に戻すことはできません。",
    cancel: "キャンセル",
    empty: "まずポケモンを選びましょう",
    emptyHint: "6匹まで選んで、それぞれの持ち物、技、特性、性格を決めます。",
    add: "ポケモンを追加",
    addHint: "大会でよく使われる順です。",
    nobody: "ポケモンが見つかりません。",
    missing: "チームが見つかりません",
    missingHint: "削除されたか、別の端末で作ったチームかもしれません。",
  },
});

const MAX_NAME = 40;

type TeamEditorProps = {
  data: ChampionsData;
  team: MyTeam;
  onChange: (team: MyTeam) => void;
  /** Leave out while there's nothing saved to delete. */
  onDelete?: () => void;
};

function TeamEditor({ data, team: saved, onChange, onDelete }: TeamEditorProps) {
  const t = useText(TEXT);
  const team = useMemo(() => keepKnown(saved, data), [saved, data]);
  const [selected, setSelected] = useState("");
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { sets } = team;
  const current = sets.find(({ species }) => species === selected) ?? sets[0];
  const numbers = new Set(sets.map(({ species }) => data.byId.get(species)?.num));

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <label className="relative min-w-0 flex-1 lg:max-w-xl">
            <input
              value={team.name}
              onChange={(event) => onChange({ ...team, name: event.target.value })}
              placeholder={t.unnamed}
              aria-label={t.name}
              maxLength={MAX_NAME}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="done"
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
              }}
              className="h-12 w-full rounded-2xl border border-transparent bg-transparent pr-10 font-heading text-xl font-black tracking-tight outline-none transition-[border-color,padding,background-color] font-wide placeholder:text-muted-foreground/70 hover:border-border focus:border-primary/60 focus:bg-background/60 focus:pl-3 sm:text-2xl"
            />
            <Pencil className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          </label>
          {onDelete ? (
            <button
              type="button"
              onClick={() => setDeleting(true)}
              aria-label={t.delete}
              title={t.delete}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors outline-none hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring active:scale-92"
            >
              <Trash2 className="size-4.5" />
            </button>
          ) : null}
        </div>
        <p className="text-xs text-muted-foreground">{t.saved}</p>
      </div>

      <TeamSlots
        data={data}
        sets={sets}
        selected={current?.species}
        onSelect={setSelected}
        onAdd={() => setAdding(true)}
      />

      {current ? (
        <SetEditor
          key={current.species}
          data={data}
          set={current}
          itemRepeated={current.item !== null && getRepeatedItems(sets).has(current.item)}
          onChange={(set) =>
            onChange({
              ...team,
              sets: sets.map((other) => (other.species === set.species ? set : other)),
            })
          }
          onRemove={() =>
            onChange({ ...team, sets: sets.filter((set) => set !== current) })
          }
        />
      ) : (
        <EmptyState
          title={t.empty}
          description={t.emptyHint}
          action={
            <Button onClick={() => setAdding(true)} className="mt-1 h-11 gap-1.5 rounded-xl px-4">
              <Plus className="size-4" />
              {t.add}
            </Button>
          }
        />
      )}

      <PokemonPicker
        data={data}
        open={adding}
        onOpenChange={setAdding}
        onPick={(pokemon) => {
          if (sets.length >= TEAM_SIZE) return;
          onChange({ ...team, sets: [...sets, createSet(pokemon, data)] });
          setSelected(pokemon.id);
        }}
        isDisabled={(pokemon) => numbers.has(pokemon.num)}
        title={t.add}
        description={t.addHint}
        empty={t.nobody}
      />
      <Sheet
        open={deleting}
        onOpenChange={setDeleting}
        title={t.deleteTitle}
        description={t.deleteHint}
      >
        <div className="flex gap-2">
          <SheetClose className="flex h-12 flex-1 items-center justify-center rounded-2xl border border-border text-sm font-semibold transition-colors hover:bg-muted">
            {t.cancel}
          </SheetClose>
          <button
            type="button"
            onClick={onDelete}
            className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-destructive text-sm font-bold text-white transition-transform active:scale-[0.98]"
          >
            {t.delete}
          </button>
        </div>
      </Sheet>
    </div>
  );
}

/** Builds or edits a team. Without `?team=`, starts a new one, saved on the first change. */
function TeamBuilder() {
  const t = useText(TEXT);
  const id = useSearchParams().get("team");
  const teams = useMyTeams();
  const [draft] = useState(createTeam);
  const saved = teams.find((team) => team.id === id);
  const team = id ? saved : draft;
  const onBack = useBackNavigation("/champions/teams?view=mine");

  const change = (next: MyTeam) => {
    saveTeam(next);
    if (!id) window.history.replaceState(null, "", `?team=${next.id}`);
  };

  return (
    <ChampionsPage
      tabTitle={team?.name || t.title}
      back={{ title: team?.name || t.title, onBack }}
      toolbar={
        <>
          <h1 className="sr-only">{t.title}</h1>
          <div className="mb-2 max-lg:hidden">
            <BackButton onClick={onBack} />
          </div>
        </>
      }
    >
      {(data) =>
        team ? (
          <TeamEditor
            data={data}
            team={team}
            onChange={change}
            onDelete={
              saved
                ? () => {
                    deleteTeam(saved.id);
                    onBack();
                  }
                : undefined
            }
          />
        ) : (
          <EmptyState
            title={t.missing}
            description={t.missingHint}
            action={<BackButton onClick={onBack} />}
          />
        )
      }
    </ChampionsPage>
  );
}

/** The boundary is in here, not in the page, so that the previous screen stays until this one has loaded. */
export function TeamBuilderView() {
  return (
    <Suspense>
      <TeamBuilder />
    </Suspense>
  );
}
