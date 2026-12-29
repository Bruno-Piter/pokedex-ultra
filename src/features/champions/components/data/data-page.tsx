"use client";

import { useCallback, type ReactNode } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { DexSearch } from "@/components/layout/dex-search";
import { VirtualGrid, type GridLayout, type ScrollMemory } from "@/components/layout/virtual-grid";
import { Button } from "@/components/ui/button";
import type { ChampionsData } from "@/lib/data/champions";
import { ChampionsPage } from "@/features/champions/components/champions-page";
import { DataNav } from "@/features/champions/components/data/data-nav";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: { hint: "Try another search or remove a filter.", clear: "Clear filters" },
  pt: { hint: "Tente outra busca ou remova um filtro.", clear: "Limpar filtros" },
  ja: { hint: "別の言葉で検索するか、条件を外してみてください。", clear: "条件を消す" },
});

const ROW_GAP = 10;

function getColumns(width: number) {
  return width < 660 ? 1 : width < 1020 ? 2 : 3;
}

const getKey = (entry: { id: string }) => entry.id;

/** What each list says about its entries. */
export type DataPageText = {
  tabTitle: string;
  /** Screen reader heading. */
  heading: string;
  /** Plural noun, after the counter. */
  noun: string;
  search: string;
  empty: string;
};

type DataPageProps<T> = {
  text: DataPageText;
  search: string;
  onSearch: (search: string) => void;
  onReset: () => void;
  filters?: ReactNode;
  /** Beside the counter. */
  sort?: ReactNode;
  getItems: (data: ChampionsData) => T[];
  renderItem: (item: T, data: ChampionsData) => ReactNode;
  rowHeight: number;
  /** Changes with the filters. */
  signature: string;
  scroll: ScrollMemory;
};

function Results<T extends { id: string }>({
  data,
  text,
  onReset,
  sort,
  getItems,
  renderItem,
  rowHeight,
  signature,
  scroll,
}: DataPageProps<T> & { data: ChampionsData }) {
  const t = useText(TEXT);
  const items = getItems(data);
  const getLayout = useCallback(
    (width: number): GridLayout => ({
      columns: getColumns(width),
      gap: ROW_GAP,
      height: rowHeight,
    }),
    [rowHeight],
  );

  return (
    <>
      <div className="mb-3 flex min-h-10 items-center justify-between gap-3 px-1">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          <strong className="font-heading text-lg font-extrabold text-foreground tabular-nums">
            {items.length}
          </strong>{" "}
          {text.noun}
        </p>
        {sort}
      </div>
      {items.length === 0 ? (
        <EmptyState
          title={text.empty}
          description={t.hint}
          action={
            <Button onClick={onReset} className="mt-1 h-10 rounded-xl px-4">
              {t.clear}
            </Button>
          }
        />
      ) : (
        <VirtualGrid
          items={items}
          getKey={getKey}
          getLayout={getLayout}
          renderItem={(item, enterDelay) => (
            <div
              className={enterDelay === null ? "h-full" : "animate-fade-up h-full"}
              style={enterDelay ? { animationDelay: `${enterDelay}ms` } : undefined}
            >
              {renderItem(item, data)}
            </div>
          )}
          signature={signature}
          scroll={scroll}
        />
      )}
    </>
  );
}

/** Searchable list of moves, items or abilities. */
export function DataPage<T extends { id: string }>(props: DataPageProps<T>) {
  const { text, search, onSearch, filters } = props;
  return (
    <ChampionsPage
      tabTitle={text.tabTitle}
      search={
        <DexSearch
          value={search}
          onChange={onSearch}
          placeholder={`${text.search}…`}
          label={text.search}
        />
      }
      toolbar={
        <>
          <h1 className="sr-only">{text.heading}</h1>
          <DataNav />
          {filters ? <div className="mb-2">{filters}</div> : null}
        </>
      }
    >
      {(data) => <Results {...props} data={data} />}
    </ChampionsPage>
  );
}
