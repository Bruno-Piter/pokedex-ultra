import { Medal, Percent, Trophy, UsersRound } from "lucide-react";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { TierBadge } from "@/features/champions/components/tier-badge";
import { getPerformance } from "@/features/champions/utils/performance";
import { Fact } from "@/features/pokemon/components/detail/quick-facts";
import { defineText } from "@/lib/i18n/language";
import { useFormat, useText } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: { tier: "Tier", usage: "Usage", winRate: "Win rate", teams: "Teams" },
  pt: { tier: "Tier", usage: "Uso", winRate: "Vitórias", teams: "Times" },
  ja: { tier: "ティア", usage: "使用率", winRate: "勝率", teams: "チーム" },
});

/** Season results in four tiles, below the hero. */
export function PerformanceFacts({
  data,
  pokemon,
}: {
  data: ChampionsData;
  pokemon: ChampionsPokemon;
}) {
  const t = useText(TEXT);
  const format = useFormat();
  const performance = getPerformance(data, pokemon);
  return (
    <div className="grid grid-cols-4 gap-2">
      <Fact
        icon={Medal}
        label={t.tier}
        value={
          performance?.tier ? (
            <TierBadge tier={performance.tier} className="h-6 w-7" />
          ) : (
            <span className="text-muted-foreground">—</span>
          )
        }
      />
      <Fact
        icon={Percent}
        label={t.usage}
        value={performance ? format.share(performance.usage) : "—"}
      />
      <Fact
        icon={Trophy}
        label={t.winRate}
        value={format.winRate(performance?.winRate ?? null)}
      />
      <Fact icon={UsersRound} label={t.teams} value={format.number(performance?.count ?? 0)} />
    </div>
  );
}
