/** Grid shared by table rows and the desktop column header. */
export const ROW_GRID =
  "grid grid-cols-[3.5rem_minmax(0,1fr)_auto] md:grid-cols-[4rem_minmax(0,1.3fr)_minmax(0,0.85fr)_minmax(0,1.1fr)_repeat(7,minmax(0,0.44fr))]";

/** Row heights (px) used by the virtualizer; rows render at exactly this size. */
export const ROW_HEIGHT = { mobile: 78, desktop: 84 } as const;
export const ROW_GAP = 8;

export const CARD_GAP = { mobile: 10, desktop: 14 } as const;

/** Columns and size of the card grid for a list `width` px wide. */
export function getCardGrid(width: number) {
  const gap = width < 640 ? CARD_GAP.mobile : CARD_GAP.desktop;
  const columns =
    width < 520 ? 2 : width < 700 ? 3 : Math.max(4, Math.floor((width + gap) / (188 + gap)));
  const cardWidth = (width - gap * (columns - 1)) / columns;
  return { columns, gap, height: Math.round(Math.min(276, cardWidth * 1.2)) };
}
