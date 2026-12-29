"use client";

import { ChevronRight, Package, Plus, TriangleAlert, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ChampionsData } from "@/lib/data/champions";
import { ChampionsLink } from "@/features/champions/components/champions-link";
import { ItemSprite } from "@/features/champions/components/item-sprite";
import { MoveChip } from "@/features/champions/components/move-chip";
import { PokemonAvatar } from "@/features/champions/components/pokemon-tile";
import { getShownForm } from "@/features/champions/components/team-lineup";
import { ItemPicker } from "@/features/champions/components/teams/builder/item-picker";
import { MovePicker } from "@/features/champions/components/teams/builder/move-picker";
import { StatPointsEditor } from "@/features/champions/components/teams/builder/stat-points";
import {
  MAX_STAT_POINTS,
  NATURE_IDS,
  TOTAL_STAT_POINTS,
} from "@/features/champions/utils/stats";
import { MAX_MOVES, toTeamSet, type MySet } from "@/features/champions/utils/team-builder";
import { PanelSection } from "@/features/pokemon/components/detail/panel-section";
import { TypeBadge } from "@/features/pokemon/components/type-badge";
import { useGameText } from "@/features/pokemon/hooks/use-game-text";
import { describeNature, getNatureName } from "@/features/champions/utils/stats-labels";
import { defineText } from "@/lib/i18n/language";
import { useLanguage, useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    remove: (name: string) => `Remove ${name} from the team`,
    item: "Item",
    chooseItem: "Choose an item",
    repeated: "Another Pokémon on the team holds the same item. Tournaments don't allow it.",
    ability: "Ability",
    afterMega: (name: string) => `As ${name}`,
    moves: "Moves",
    addMove: "Add move",
    changeMove: (name: string) => `${name}: change moves`,
    stats: "Nature and stat points",
    statsNote: (each: number, total: number) => `Up to ${each} in each stat, ${total} in total.`,
    nature: "Nature",
    chooseNature: "Choose a nature",
    neutral: "No stat change",
  },
  pt: {
    remove: (name) => `Tirar ${name} do time`,
    item: "Item",
    chooseItem: "Escolher um item",
    repeated: "Outro Pokémon do time segura o mesmo item. Os torneios não permitem.",
    ability: "Habilidade",
    afterMega: (name) => `Como ${name}`,
    moves: "Golpes",
    addMove: "Adicionar golpe",
    changeMove: (name) => `${name}: trocar golpes`,
    stats: "Natureza e pontos de atributo",
    statsNote: (each, total) => `Até ${each} em cada atributo, ${total} no total.`,
    nature: "Natureza",
    chooseNature: "Escolher uma natureza",
    neutral: "Não muda atributos",
  },
  ja: {
    remove: (name) => `${name}をチームから外す`,
    item: "持ち物",
    chooseItem: "持ち物を選ぶ",
    repeated: "チームの別のポケモンが同じ持ち物を持っています。大会では重複できません。",
    ability: "特性",
    afterMega: (name) => `${name}のとき`,
    moves: "技",
    addMove: "技を追加",
    changeMove: (name) => `${name}：技を変更`,
    stats: "性格と能力ポイント",
    statsNote: (each, total) => `1つの能力に${each}まで、合計${total}まで。`,
    nature: "性格",
    chooseNature: "性格を選ぶ",
    neutral: "補正なし",
  },
});

function Hint({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 flex gap-2 rounded-2xl bg-primary/10 px-3 py-2.5 text-xs leading-snug">
      <TriangleAlert className="size-4 shrink-0 text-primary" />
      {children}
    </p>
  );
}

function AbilityChoice({
  data,
  abilities,
  value,
  onChange,
}: {
  data: ChampionsData;
  abilities: readonly string[];
  value: string | null;
  onChange: (id: string) => void;
}) {
  const t = useText(TEXT);
  const translate = useGameText();
  return (
    <div role="radiogroup" aria-label={t.ability} className="space-y-2">
      {abilities
        .flatMap((id) => data.abilities.get(id) ?? [])
        .map((ability) => {
          const active = ability.id === value;
          return (
            <button
              key={ability.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(ability.id)}
              className={cn(
                "block w-full rounded-2xl px-3.5 py-3 text-left ring-1 transition-colors outline-none ring-inset focus-visible:ring-3 focus-visible:ring-ring",
                active ? "bg-primary/12 ring-primary/50" : "bg-muted/60 ring-transparent hover:bg-muted",
              )}
            >
              <span className="block text-sm font-bold">{ability.name}</span>
              <span className="mt-1 block text-[13px] leading-snug text-pretty text-muted-foreground">
                {translate(ability.description)}
              </span>
            </button>
          );
        })}
    </div>
  );
}

function NatureSelect({
  value,
  popular,
  onChange,
}: {
  value: string | null;
  /** Natures its players use, most used first. */
  popular: readonly string[];
  onChange: (id: string) => void;
}) {
  const [language] = useLanguage();
  const t = TEXT[language];
  const options = [...new Set([...popular, ...NATURE_IDS])].map((id) => ({
    value: id,
    label: getNatureName(id, language),
    effect: describeNature(id, language) ?? t.neutral,
  }));
  const chosen = options.find((option) => option.value === value);

  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next);
      }}
      items={options}
    >
      <SelectTrigger
        aria-label={t.nature}
        className="mb-4 h-12 w-full rounded-2xl bg-card/80 px-3.5 text-sm font-semibold data-[size=default]:h-12"
      >
        <SelectValue>
          {chosen ? (
            <>
              {chosen.label}
              <span className="font-medium text-muted-foreground">{chosen.effect}</span>
            </>
          ) : (
            t.chooseNature
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} className="max-h-80 rounded-xl p-1">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} className="py-2">
            {option.label}
            <span className="text-xs text-muted-foreground">{option.effect}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type SetEditorProps = {
  data: ChampionsData;
  set: MySet;
  /** Another Pokémon of the team holds the same item. */
  itemRepeated: boolean;
  onChange: (set: MySet) => void;
  onRemove: () => void;
};

/** Everything that can be chosen for one Pokémon of the team. */
export function SetEditor({ data, set, itemRepeated, onChange, onRemove }: SetEditorProps) {
  const t = useText(TEXT);
  const translate = useGameText();
  const [picking, setPicking] = useState<"item" | "moves" | null>(null);
  const pokemon = data.byId.get(set.species);
  const shown = getShownForm(toTeamSet(set, data), data);
  if (!pokemon || !shown) return null;

  const item = set.item ? data.items.get(set.item) : undefined;
  const megaAbility = shown.kind === "mega" ? data.abilities.get(shown.abilities[0]) : undefined;
  const update = (change: Partial<MySet>) => onChange({ ...set, ...change });

  return (
    <div className="space-y-4">
      <section className="glass-panel flex items-center gap-3 rounded-3xl p-3.5">
        <ChampionsLink
          pokemon={shown}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          <PokemonAvatar pokemon={shown} className="size-14" />
          <span className="min-w-0">
            <h2 className="flex items-center gap-1 font-heading text-base leading-tight font-extrabold sm:text-lg">
              <span className="line-clamp-2">{shown.name}</span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </h2>
            <span className="mt-1.5 flex gap-1.5">
              {shown.types.map((type) => (
                <TypeBadge key={type} type={type} size="sm" />
              ))}
            </span>
          </span>
        </ChampionsLink>
        <button
          type="button"
          onClick={onRemove}
          aria-label={t.remove(pokemon.name)}
          title={t.remove(pokemon.name)}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors outline-none hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring active:scale-92"
        >
          <X className="size-5" />
        </button>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <PanelSection title={t.item}>
            <button
              type="button"
              onClick={() => setPicking("item")}
              className="flex min-h-16 w-full items-center gap-3 rounded-2xl bg-muted/60 p-2.5 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-card">
                {item ? (
                  <ItemSprite item={item} className="size-8" />
                ) : (
                  <Package className="size-5 text-muted-foreground" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{item?.name ?? t.chooseItem}</span>
                {item ? (
                  <span className="mt-0.5 block text-xs leading-snug text-pretty text-muted-foreground">
                    {translate(item.description)}
                  </span>
                ) : null}
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
            </button>
            {itemRepeated ? <Hint>{t.repeated}</Hint> : null}
          </PanelSection>

          <PanelSection title={`${t.moves} ${set.moves.length}/${MAX_MOVES}`}>
            <div className="grid grid-cols-2 gap-2">
              {set.moves.map((id) => {
                const move = data.moves.get(id);
                return (
                  <MoveChip
                    key={id}
                    move={move}
                    onSelect={() => setPicking("moves")}
                    label={move ? t.changeMove(move.name) : undefined}
                    className="h-11"
                  />
                );
              })}
              {Array.from({ length: MAX_MOVES - set.moves.length }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setPicking("moves")}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-full border border-dashed border-border text-xs font-semibold text-muted-foreground transition-colors outline-none hover:border-primary hover:text-primary focus-visible:ring-3 focus-visible:ring-ring active:scale-95"
                >
                  <Plus className="size-4" />
                  {t.addMove}
                </button>
              ))}
            </div>
          </PanelSection>

          <PanelSection title={t.ability}>
            <AbilityChoice
              data={data}
              abilities={pokemon.abilities}
              value={set.ability}
              onChange={(ability) => update({ ability })}
            />
            {megaAbility ? (
              <p className="mt-3 px-1 text-[13px] leading-snug text-muted-foreground">
                {t.afterMega(shown.name)}:{" "}
                <strong className="font-bold text-foreground">{megaAbility.name}</strong>.{" "}
                {translate(megaAbility.description)}
              </p>
            ) : null}
          </PanelSection>
        </div>

        <PanelSection
          title={t.stats}
          description={t.statsNote(MAX_STAT_POINTS, TOTAL_STAT_POINTS)}
        >
          <NatureSelect
            value={set.nature}
            popular={data.usage.get(pokemon.species)?.natures.map(({ id }) => id) ?? []}
            onChange={(nature) => update({ nature })}
          />
          <StatPointsEditor
            pokemon={shown}
            nature={set.nature}
            points={set.points}
            onChange={(points) => update({ points })}
          />
        </PanelSection>
      </div>

      <ItemPicker
        data={data}
        pokemon={pokemon}
        value={set.item}
        onPick={(id) => update({ item: id })}
        open={picking === "item"}
        onOpenChange={(open) => setPicking(open ? "item" : null)}
      />
      <MovePicker
        data={data}
        pokemon={pokemon}
        value={set.moves}
        onChange={(moves) => update({ moves })}
        open={picking === "moves"}
        onOpenChange={(open) => setPicking(open ? "moves" : null)}
      />
    </div>
  );
}
