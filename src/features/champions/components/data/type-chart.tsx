import { getAttackMultiplier } from "@/features/pokemon/utils/type-effectiveness";
import { POKEMON_TYPES } from "@/features/pokemon/utils/format";
import { TypeIcon } from "@/features/pokemon/components/type-icon";
import { TYPE_NAMES } from "@/features/pokemon/utils/type-names";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: { caption: "Damage of each attacking type against each defending type" },
  pt: { caption: "Dano de cada tipo de ataque contra cada tipo de defesa" },
  ja: { caption: "攻撃するタイプと受けるタイプごとのダメージ" },
});

const CELLS: Record<string, { text: string; className: string }> = {
  "2": { text: "2", className: "bg-emerald-500 text-emerald-950" },
  "0.5": { text: "½", className: "bg-rose-600 text-white" },
  "0": { text: "0", className: "bg-foreground text-background" },
};

/** Every matchup at once: attackers down the side, defenders across the top. */
export function TypeChart({ highlight }: { highlight: readonly string[] }) {
  const t = useText(TEXT);
  const names = useText(TYPE_NAMES);
  return (
    <div className="no-scrollbar relative overflow-x-auto rounded-2xl">
      <table className="mx-auto border-separate border-spacing-[3px]">
        <caption className="sr-only">{t.caption}</caption>
        <thead>
          <tr>
            <td className="sticky left-0 z-10 bg-card" />
            {POKEMON_TYPES.map((type) => (
              <th key={type} scope="col" className="p-0 pb-1" title={names[type]}>
                <TypeIcon type={type} className="mx-auto size-6" />
                <span className="sr-only">{names[type]}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {POKEMON_TYPES.map((attack) => (
            <tr key={attack} className="group">
              <th
                scope="row"
                className="sticky left-0 z-10 bg-card p-0 pr-1.5 text-left text-xs font-semibold"
              >
                <span className="flex items-center gap-2">
                  <TypeIcon type={attack} className="size-6" />
                  <span className="max-sm:sr-only">{names[attack]}</span>
                </span>
              </th>
              {POKEMON_TYPES.map((defense) => {
                const cell = CELLS[String(getAttackMultiplier(attack, defense))];
                const lit = highlight.includes(attack) || highlight.includes(defense);
                return (
                  <td
                    key={defense}
                    title={`${names[attack]} → ${names[defense]}`}
                    className={cn(
                      "size-7 min-w-7 rounded-md p-0 text-center font-heading text-xs font-bold transition-opacity lg:size-8 lg:min-w-8",
                      cell?.className ?? "bg-muted/60",
                      highlight.length > 0 && !lit && "opacity-25",
                    )}
                  >
                    {cell?.text}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
