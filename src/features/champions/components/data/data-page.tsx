"use client";

import { useCallback, type ReactNode } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { DexSearch } from "@/components/layout/dex-search";
import { VirtualGrid, type GridLayout, type ScrollMemory } from "@/components/layout/virtual-grid";
import { Button } from "@/components/ui/button";
import type { ChampionsData } from "@/lib/data/champions";
import { ChampionsPage } from "@/features/champions/components/champions-page";
import { DataNav } from "@/features/champions/components/data/data-nav";

const ROW_GAP = 10;

function getColumns(width: number) {
  return width < 660 ? 1 : width < 1020 ? 2 : 3;
}

const getKey = (entry: { id: string }) => entry.id;

type DataPageProps<T> = {
  /** Screen reader heading, e.g. "Moves". */
  title: string;
  /** Plural noun for the counter, e.g. "moves". */
  noun: string;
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
  noun,
  onReset,
  sort,
  getItems,
  renderItem,
  rowHeight,
  signature,
  scroll,
}: DataPageProps<T> & { data: ChampionsData }) {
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
          {noun}
        </p>
        {sort}
      </div>
      {items.length === 0 ? (
        <EmptyState
          title={`No ${noun} found`}
          description="Try another search or remove a filter."
          action={
            <Button onClick={onReset} className="mt-1 h-10 rounded-xl px-4">
              Clear filters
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
  const { title, noun, search, onSearch, filters } = props;
  return (
    <ChampionsPage
      search={
        <DexSearch
          value={search}
          onChange={onSearch}
          placeholder={`Search ${noun}…`}
          label={`Search ${noun}`}
        />
      }
      toolbar={
        <>
          <h1 className="sr-only">{title} in Pokémon Champions</h1>
          <DataNav />
          {filters ? <div className="mb-2">{filters}</div> : null}
        </>
      }
    >
      {(data) => <Results {...props} data={data} />}
    </ChampionsPage>
  );
}
