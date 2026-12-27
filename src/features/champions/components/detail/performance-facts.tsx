import { Medal, Percent, Trophy, UsersRound } from "lucide-react";
import type { ChampionsData, ChampionsPokemon } from "@/lib/data/champions";
import { TierBadge } from "@/features/champions/components/tier-badge";
import { formatShare, formatWinRate } from "@/features/champions/utils/format";
import { getPerformance } from "@/features/champions/utils/performance";
import { Fact } from "@/features/pokemon/components/detail/quick-facts";

/** Season results in four tiles, below the hero. */
export function PerformanceFacts({
  data,
  pokemon,
}: {
  data: ChampionsData;
  pokemon: ChampionsPokemon;
}) {
  const performance = getPerformance(data, pokemon);
  return (
    <div className="grid grid-cols-4 gap-2">
      <Fact
        icon={Medal}
        label="Tier"
        value={
          performance?.tier ? (
            <TierBadge tier={performance.tier} className="h-6 w-7" />
          ) : (
            <span className="text-muted-foreground">—</span>
          )
        }
      />
      <Fact icon={Percent} label="Usage" value={performance ? formatShare(performance.usage) : "—"} />
      <Fact icon={Trophy} label="Win rate" value={formatWinRate(performance?.winRate ?? null)} />
      <Fact
        icon={UsersRound}
        label="Teams"
        value={(performance?.count ?? 0).toLocaleString("en-US")}
      />
    </div>
  );
}
