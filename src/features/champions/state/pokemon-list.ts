import { DEFAULT_LIST_FILTERS } from "@/features/champions/utils/pokemon-list";
import { createViewStore } from "@/lib/view-store";

const store = createViewStore(DEFAULT_LIST_FILTERS);

export const useListFilters = store.use;
export const setListFilters = store.set;
export const resetListFilters = store.reset;
export const listScroll = store.scroll;
