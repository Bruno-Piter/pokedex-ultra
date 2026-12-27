import { createViewStore } from "@/lib/view-store";

export const TEAMS_STEP = 18;

const store = createViewStore({ visible: TEAMS_STEP });

/** Number of teams on screen, kept so Back returns to the same place. */
export const useVisibleTeams = () => store.use().visible;
export const showMoreTeams = (visible: number) => store.set({ visible: visible + TEAMS_STEP });
export const resetVisibleTeams = store.reset;
