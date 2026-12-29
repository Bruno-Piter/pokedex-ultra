"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Info, Search } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGameText } from "@/features/pokemon/hooks/use-game-text";
import { matchesTypeName } from "@/features/pokemon/utils/type-names";
import { normalizeSearchText } from "@/lib/data/catalog";
import type { PokemonDetail } from "@/features/pokemon/api/pokemon.api";
import { useMovesIndex } from "@/features/pokemon/hooks/use-catalog";
import { useLearnsetSource } from "@/features/pokemon/hooks/use-pokemon-detail";
import {
  DamageClassTag,
  useCategoryOptions,
  type CategoryFilter,
} from "@/features/pokemon/components/damage-class";
import { DetailLines } from "@/features/pokemon/components/detail-lines";
import { EffectFacts } from "@/features/pokemon/components/effect-facts";
import { TargetFilter } from "@/features/pokemon/components/filters/target-filter";
import { TargetIcon } from "@/features/pokemon/components/target-icon";
import { TypeBadge } from "@/features/pokemon/components/type-badge";
import { useDetails, useMoveFacts } from "@/features/pokemon/hooks/use-details";
import {
  collectLearnedMoves,
  formatMoveValue,
  groupLearnedMoves,
  MOVE_SECTIONS,
  type LearnedMove,
  type MoveSection,
} from "@/features/pokemon/utils/move-groups";
import {
  getTargetGroup,
  hitsMany,
  matchesTarget,
  MOVE_TARGET_LABELS,
  TARGET_GROUP_LABELS,
  type TargetFilter as Target,
} from "@/features/pokemon/utils/move-targets";
import {
  getGameOptions,
  pickDefaultGame,
  type GameOption,
} from "@/features/pokemon/utils/version-group";
import { toShowdownId } from "@/lib/data/battle-data";
import type { MoveFacts } from "@/lib/data/details";
import { defineText, type Language } from "@/lib/i18n/language";
import { useLanguage, useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    noDescription: "No description available.",
    priority: "Priority",
    level: "Lv.",
    machine: "TM",
    evolution: "Evo.",
    move: "Move",
    type: "Type",
    category: "Category",
    power: "Pwr",
    accuracy: "Acc",
    loading: "Loading moves",
    error: "Couldn't load the moves",
    dataError: "Couldn't load move data",
    noData: "No move data yet",
    noDataHint: (name: string) => `PokéAPI doesn't list any moves for ${name}.`,
    game: "Game",
    count: (count: number) => `${count} moves`,
    placeholder: "Search moves or types…",
    search: "Search moves",
    shared: (name: string) => `This form shares its moves with ${name}.`,
    noMatch: "No matching moves",
    noMatchHint: "Try another search, category, target or game.",
    latest: (game: string) => `As in Scarlet and Violet. In ${game} it may work differently.`,
    note: (game: string) =>
      `Power, accuracy and PP as in ${game}. Tap a move to see what it does.`,
  },
  pt: {
    noDescription: "Sem descrição disponível.",
    priority: "Prioridade",
    level: "Nv.",
    machine: "TM",
    evolution: "Evo.",
    move: "Golpe",
    type: "Tipo",
    category: "Categoria",
    power: "Poder",
    accuracy: "Prec.",
    loading: "Carregando golpes",
    error: "Não foi possível carregar os golpes",
    dataError: "Não foi possível carregar os dados dos golpes",
    noData: "Ainda não há golpes",
    noDataHint: (name) => `A PokéAPI não lista nenhum golpe de ${name}.`,
    game: "Jogo",
    count: (count) => `${count} golpes`,
    placeholder: "Buscar golpes ou tipos…",
    search: "Buscar golpes",
    shared: (name) => `Esta forma usa os mesmos golpes de ${name}.`,
    noMatch: "Nenhum golpe encontrado",
    noMatchHint: "Tente outra busca, categoria, alvo ou jogo.",
    latest: (game) => `Como em Scarlet e Violet. Em ${game} pode ser diferente.`,
    note: (game) =>
      `Poder, precisão e PP como em ${game}. Toque em um golpe para ver o que ele faz.`,
  },
  ja: {
    noDescription: "説明はありません。",
    priority: "優先度",
    level: "Lv.",
    machine: "番号",
    evolution: "進化",
    move: "技",
    type: "タイプ",
    category: "分類",
    power: "威力",
    accuracy: "命中",
    loading: "技を読み込み中",
    error: "技を読み込めませんでした",
    dataError: "技のデータを読み込めませんでした",
    noData: "技のデータはまだありません",
    noDataHint: (name) => `PokéAPIに${name}の技が登録されていません。`,
    game: "ゲーム",
    count: (count) => `${count}個`,
    placeholder: "技かタイプで検索…",
    search: "技を検索",
    shared: (name) => `このすがたの技は${name}と同じです。`,
    noMatch: "合う技がありません",
    noMatchHint: "検索、分類、対象、ゲームのどれかを変えてみてください。",
    latest: (game) => `スカーレット・バイオレットでの効果です。${game}では異なる場合があります。`,
    note: (game) => `威力、命中、PPは${game}のものです。技をタップすると効果が見られます。`,
  },
});

const ROW_GRID =
  "grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-x-3 md:grid-cols-[3.25rem_minmax(0,1.6fr)_5rem_6.25rem_2.75rem_2.75rem_2.25rem_1rem]";

const JAPANESE_MACHINES: Record<string, string> = { TM: "マ", HM: "ひ", TR: "レ" };

/** "TM126", or "マ126" in Japanese (わざマシン, ひでんマシン and わざレコード). */
function machineLabel(machine: string, language: Language): string {
  return language === "ja"
    ? machine.replace(/^(TM|HM|TR)/, (prefix) => JAPANESE_MACHINES[prefix])
    : machine;
}

function learnLabel(move: LearnedMove, language: Language): string {
  if (move.method === "level-up") return move.level > 0 ? String(move.level) : TEXT[language].evolution;
  if (move.method === "machine") return move.machine ? machineLabel(move.machine, language) : "TM";
  return "—";
}

/** Games the long descriptions are right about; the others may have older rules. */
const CURRENT_GAMES = ["scarlet-violet", "champions"];

/** What a move does, who it hits and its exact rules. */
function MoveDetails({ move, game, facts }: { move: LearnedMove; game: GameOption; facts: MoveFacts | undefined }) {
  const t = useText(TEXT);
  const targets = useText(MOVE_TARGET_LABELS);
  const details = useDetails();
  const id = toShowdownId(move.name);
  const { target, effects } = facts?.[id] ?? {};
  const group = getTargetGroup(target);
  const own = game.id === "champions" ? details?.champions.moves[id] : undefined;
  const text = own ?? details?.moves[id];
  const note = CURRENT_GAMES.includes(game.id) ? undefined : t.latest(game.label);
  return (
    <div className="mx-3 mb-3 flex gap-2.5 rounded-2xl bg-muted/50 p-3 text-sm md:mx-4">
      <Info className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="min-w-0 flex-1 space-y-2.5">
        <p className="text-pretty">{move.effect ?? t.noDescription}</p>
        {effects ? <EffectFacts effects={effects} /> : null}
        {(group && target) || (move.info && move.info.priority !== 0) ? (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-muted-foreground">
            {group && target ? (
              <span className="flex items-center gap-1.5">
                <TargetIcon group={group} className="size-4 text-primary" />
                {targets[target]}
              </span>
            ) : null}
            {move.info && move.info.priority !== 0 ? (
              <span className="text-primary">
                {t.priority} {move.info.priority > 0 ? `+${move.info.priority}` : move.info.priority}
              </span>
            ) : null}
          </p>
        ) : null}
        {text ? <DetailLines text={text} note={note} className="border-t border-border/50 pt-2.5" /> : null}
      </div>
    </div>
  );
}

function MoveRow({
  move,
  game,
  facts,
  expanded,
  onToggle,
  animationDelay,
}: {
  move: LearnedMove;
  game: GameOption;
  facts: MoveFacts | undefined;
  expanded: boolean;
  onToggle: () => void;
  animationDelay: number | null;
}) {
  const [language] = useLanguage();
  const type = move.stats?.type ?? move.info?.type ?? "normal";
  const panelId = useId();
  const target = facts?.[toShowdownId(move.name)]?.target;
  const group = hitsMany(target) ? getTargetGroup(target) : undefined;

  return (
    <li
      className={cn("border-t border-border/40 first:border-t-0", animationDelay !== null && "animate-fade-up")}
      style={animationDelay !== null ? { animationDelay: `${animationDelay}ms` } : undefined}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={panelId}
        className={cn(
          ROW_GRID,
          "w-full px-3 py-2.5 text-left transition-colors hover:bg-muted/50 focus-visible:bg-muted/60 focus-visible:outline-none md:px-4",
          expanded && "bg-muted/40",
        )}
      >
        <span className="font-heading text-xs font-semibold text-muted-foreground tabular-nums">
          {learnLabel(move, language)}
        </span>

        <span className="min-w-0">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold">{move.label}</span>
            {group ? (
              <span role="img" aria-label={TARGET_GROUP_LABELS[language][group]} title={TARGET_GROUP_LABELS[language][group]}>
                <TargetIcon group={group} className="size-4 text-primary" />
              </span>
            ) : null}
          </span>
          <span className="mt-1 flex items-center gap-1.5 md:hidden">
            <TypeBadge type={type} size="sm" />
            <DamageClassTag damageClass={move.damageClass} compact />
          </span>
        </span>

        <span className="hidden md:block">
          <TypeBadge type={type} size="sm" />
        </span>
        <span className="hidden md:block">
          <DamageClassTag damageClass={move.damageClass} />
        </span>

        {/* Phones: power on top, accuracy · PP below. */}
        <span className="text-right md:hidden">
          <span className="block font-heading text-sm font-bold tabular-nums">
            {formatMoveValue(move.stats?.power ?? null)}
          </span>
          <span className="block font-heading text-[10px] text-muted-foreground tabular-nums">
            {formatMoveValue(move.stats?.accuracy ?? null, "%")} · {formatMoveValue(move.stats?.pp ?? null)} PP
          </span>
        </span>

        <span className="hidden text-center font-heading text-sm font-semibold tabular-nums md:block">
          {formatMoveValue(move.stats?.power ?? null)}
        </span>
        <span className="hidden text-center font-heading text-sm tabular-nums md:block">
          {formatMoveValue(move.stats?.accuracy ?? null)}
        </span>
        <span className="hidden text-center font-heading text-sm tabular-nums md:block">
          {formatMoveValue(move.stats?.pp ?? null)}
        </span>
        <ChevronDown
          className={cn(
            "hidden size-4 text-muted-foreground transition-transform duration-300 md:block",
            expanded && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <MoveDetails move={move} game={game} facts={facts} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

function SectionBlock({
  section,
  game,
  facts,
  expanded,
  onToggleMove,
  startIndex,
}: {
  section: MoveSection;
  game: GameOption;
  facts: MoveFacts | undefined;
  expanded: string | null;
  onToggleMove: (key: string) => void;
  startIndex: number;
}) {
  const t = useText(TEXT);
  const { title, description } = useText(MOVE_SECTIONS)[section.id];
  const [open, setOpen] = useState(true);
  const lastColumn = section.id === "level-up" ? t.level : section.id === "machine" ? t.machine : "";

  return (
    <section className="overflow-hidden rounded-2xl ring-1 ring-border/60">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 bg-muted/50 px-4 py-3 text-left transition-colors hover:bg-muted/70"
      >
        <span>
          <span className="font-heading text-sm font-bold">{title}</span>
          <span className="ml-2 rounded-full bg-background/70 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground tabular-nums">
            {section.moves.length}
          </span>
          {description ? (
            <span className="mt-0.5 block text-[11px] text-muted-foreground">{description}</span>
          ) : null}
        </span>
        <ChevronDown
          className={cn("size-4 text-muted-foreground transition-transform duration-300", !open && "-rotate-90")}
        />
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div
              className={cn(
                ROW_GRID,
                "hidden border-b border-border/40 px-4 py-2 text-[11px] font-semibold text-muted-foreground md:grid",
              )}
            >
              <span>{lastColumn}</span>
              <span>{t.move}</span>
              <span>{t.type}</span>
              <span>{t.category}</span>
              <span className="text-center">{t.power}</span>
              <span className="text-center">{t.accuracy}</span>
              <span className="text-center">PP</span>
              <span />
            </div>
            <ul>
              {section.moves.map((move, index) => (
                <MoveRow
                  key={move.key}
                  move={move}
                  game={game}
                  facts={facts}
                  expanded={expanded === move.key}
                  onToggle={() => onToggleMove(move.key)}
                  animationDelay={startIndex + index < 14 ? (startIndex + index) * 22 : null}
                />
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function MovesSkeleton() {
  const t = useText(TEXT);
  return (
    <div className="space-y-3" aria-busy aria-label={t.loading}>
      <div className="flex gap-2">
        <Skeleton className="h-10 w-48 rounded-xl" />
        <Skeleton className="h-10 flex-1 rounded-xl" />
      </div>
      {Array.from({ length: 8 }).map((_, index) => (
        <Skeleton key={index} className="h-12 rounded-xl" style={{ opacity: 1 - index * 0.1 }} />
      ))}
    </div>
  );
}

type MovesPanelProps = {
  pokemon: UseQueryResult<PokemonDetail>;
  displayName: string;
  /** Default form, used when this form has no learnset of its own. */
  base: { id: number; displayName: string } | undefined;
};

export function MovesPanel({ pokemon, displayName, base }: MovesPanelProps) {
  const t = useText(TEXT);
  const [language] = useLanguage();
  const categoryOptions = useCategoryOptions();
  const translate = useGameText();
  const movesIndex = useMovesIndex();
  const learnset = useLearnsetSource(pokemon.data, base?.id);
  const [gameId, setGameId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [chosenTarget, setTarget] = useState<Target>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  // Without them, everything but the target filter still works.
  const facts = useMoveFacts();
  const target = facts ? chosenTarget : "all";

  const games = useMemo(
    () =>
      learnset.moves && movesIndex.data ? getGameOptions(learnset.moves, movesIndex.data, language) : [],
    [learnset.moves, movesIndex.data, language],
  );
  const game = games.find((option) => option.id === gameId) ?? pickDefaultGame(games);

  const learned = useMemo(
    () =>
      learnset.moves && movesIndex.data && game
        ? collectLearnedMoves(learnset.moves, game, movesIndex.data, translate)
        : [],
    [learnset.moves, movesIndex.data, game, translate],
  );

  const sections = useMemo(() => {
    const search = normalizeSearchText(query);
    const filtered = learned.filter(
      (move) =>
        (category === "all" || move.damageClass === category) &&
        (target === "all" || matchesTarget(facts?.[toShowdownId(move.name)]?.target, target)) &&
        (!search ||
          (move.info?.search ?? normalizeSearchText(move.label)).includes(search) ||
          matchesTypeName(move.stats?.type ?? "", search)),
    );
    return groupLearnedMoves(filtered);
  }, [learned, query, category, target, facts]);

  const toggleMove = (key: string) => setExpanded((current) => (current === key ? null : key));

  if (pokemon.isError || (learnset.fromBase && learnset.baseQuery.isError)) {
    return (
      <ErrorState
        title={t.error}
        onRetry={() => {
          void pokemon.refetch();
          if (learnset.fromBase) void learnset.baseQuery.refetch();
        }}
        retrying={pokemon.isFetching || learnset.baseQuery.isFetching}
      />
    );
  }
  if (movesIndex.isError) {
    return (
      <ErrorState
        title={t.dataError}
        onRetry={() => void movesIndex.refetch()}
        retrying={movesIndex.isFetching}
      />
    );
  }
  if (!learnset.moves || !movesIndex.data) {
    return <MovesSkeleton />;
  }
  if (!game) {
    return (
      <EmptyState
        title={t.noData}
        description={t.noDataHint(displayName)}
      />
    );
  }

  // Index of each section's first row, for the staggered entrance.
  const sectionStarts = sections.map((_, sectionIndex) =>
    sections.slice(0, sectionIndex).reduce((sum, section) => sum + section.moves.length, 0),
  );

  return (
    <div className="space-y-4">
      <div className="glass-panel space-y-3 rounded-3xl p-3 sm:p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select
            value={game.id}
            onValueChange={(value) => {
              if (typeof value === "string") {
                setGameId(value);
                setExpanded(null);
              }
            }}
            items={games.map((option) => ({ value: option.id, label: option.label }))}
          >
            <SelectTrigger className="h-10 w-full rounded-xl bg-background/60 px-3 sm:w-64" aria-label={t.game}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {games.map((option) => (
                <SelectItem key={option.id} value={option.id} className="py-2">
                  <span className="flex w-full items-center justify-between gap-3">
                    {option.label}
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      {t.count(option.moveCount)}
                    </span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <label className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.placeholder}
              aria-label={t.search}
              autoComplete="off"
              spellCheck={false}
              className="h-10 w-full rounded-xl border border-border/70 bg-background/60 pr-3 pl-9 text-sm outline-none transition-[border-color,box-shadow] focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            />
          </label>
        </div>

        <Segmented
          label={t.category}
          options={categoryOptions}
          value={category}
          onChange={setCategory}
        />
        {facts ? (
          <TargetFilter value={target} onChange={setTarget} className="-mx-3 px-3 sm:-mx-4 sm:px-4" />
        ) : null}

        {learnset.fromBase && base ? (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Info className="size-3.5" />
            {t.shared(base.displayName)}
          </p>
        ) : null}
      </div>

      {sections.length === 0 ? (
        <EmptyState
          title={t.noMatch}
          description={t.noMatchHint}
        />
      ) : (
        <div key={`${game.id}:${category}:${target}`} className="space-y-3">
          {sections.map((section, sectionIndex) => (
            <SectionBlock
              key={section.id}
              section={section}
              game={game}
              facts={facts}
              expanded={expanded}
              onToggleMove={toggleMove}
              startIndex={sectionStarts[sectionIndex]}
            />
          ))}
          <p className="px-1 text-[11px] text-muted-foreground">
            {t.note(game.label)}
          </p>
        </div>
      )}
    </div>
  );
}
