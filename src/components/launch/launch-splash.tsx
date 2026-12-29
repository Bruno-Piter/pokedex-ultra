import { KantoCover } from "@/components/launch/kanto-cover";
import { RotomCover } from "@/components/launch/rotom-cover";
import { SinnohCover } from "@/components/launch/sinnoh-cover";
import { UltraCover } from "@/components/launch/ultra-cover";

/**
 * Opening of the installed app, drawn before JavaScript loads: a closed Pokédex
 * that waits for a tap while the app loads behind it.
 *
 * It is static markup: `data-launch` and `data-dex` on <html> choose what shows
 * and move it (lib/launch.ts sets them; styles/dex.css holds the animations).
 */
export function LaunchSplash() {
  return (
    <div className="launch">
      <button type="button" className="dex">
        <KantoCover />
        <SinnohCover />
        <RotomCover />
        <UltraCover />
        {/* Before JavaScript only CSS can choose the language (<html lang>). */}
        <span className="dex-hint">
          <span lang="en">Tap to open</span>
          <span lang="pt-BR">Toque para abrir</span>
          <span lang="ja">タップして開く</span>
        </span>
      </button>
    </div>
  );
}
