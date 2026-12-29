import type { TargetGroup } from "@/features/pokemon/utils/move-targets";

/** The opponents above, the user and its partner below. */
const SPOTS = [
  [5, 5],
  [11, 5],
  [5, 11],
  [11, 11],
] as const;

const HIT: Record<TargetGroup, readonly number[]> = {
  single: [0],
  foes: [0, 1],
  around: [0, 1, 3],
  own: [2, 3],
  field: [0, 1, 2, 3],
};

/** A Double Battle seen from above, with the ones the move hits filled in. */
export function TargetIcon({ group, className }: { group: TargetGroup; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden>
      {SPOTS.map(([cx, cy], index) => (
        <circle key={index} cx={cx} cy={cy} r={2.3} opacity={HIT[group].includes(index) ? 1 : 0.3} />
      ))}
      {group === "field" ? (
        <rect x={0.75} y={0.75} width={14.5} height={14.5} rx={4} fill="none" stroke="currentColor" strokeWidth={1.25} />
      ) : null}
    </svg>
  );
}
