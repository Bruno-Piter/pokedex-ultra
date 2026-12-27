import { createViewStore } from "@/lib/view-store";

export type EntryKind = "move" | "item" | "ability";

type EntrySheetState = {
  open: boolean;
  /** Kept while the sheet slides away. */
  entry: { kind: EntryKind; id: string } | null;
};

const store = createViewStore<EntrySheetState>({ open: false, entry: null });

export const useEntrySheet = store.use;

/** Shows what a move, item or ability does and who uses it. */
export function openEntry(kind: EntryKind, id: string) {
  store.set({ open: true, entry: { kind, id } });
}

export function closeEntry() {
  store.set({ open: false });
}
