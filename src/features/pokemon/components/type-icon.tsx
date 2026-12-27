import { getTypeColor, isPokemonType } from "@/features/pokemon/utils/format";
import { TYPE_ICON_SHAPES } from "@/features/pokemon/utils/type-icons";
import { cn } from "@/lib/utils";

type TypeIconProps = {
  type: string;
  /** Hides the colored disc, for icons already sitting on the type's color. */
  bare?: boolean;
  /** Color behind a bare icon, used for its cut-outs. */
  background?: string;
  className?: string;
};

/** Round type symbol. Decorative: pair it with a text label or an aria-label. */
export function TypeIcon({ type, bare = false, background, className }: TypeIconProps) {
  if (!isPokemonType(type)) return null;
  const color = background ?? getTypeColor(type);
  return (
    <svg
      viewBox={bare ? "36 36 184 184" : "0 0 256 256"}
      aria-hidden
      className={cn("size-5 shrink-0", className)}
    >
      {bare ? null : <circle cx="128" cy="128" r="128" fill={color} />}
      {TYPE_ICON_SHAPES[type].map(([path, white], index) => (
        <path key={index} d={path} fill={white ? "#fff" : color} />
      ))}
    </svg>
  );
}
