import { KantoCover } from "@/components/launch/kanto-cover";
import { RotomCover } from "@/components/launch/rotom-cover";
import { SinnohCover } from "@/components/launch/sinnoh-cover";
import { NewsScreen } from "@/components/launch/news-screen";
import { UltraCover } from "@/components/launch/ultra-cover";
import { EveryLanguage } from "@/components/ui/every-language";

const HINT = { en: "Tap to open", pt: "Toque para abrir", ja: "タップして開く" };

/**
 * What comes before the app, drawn before JavaScript loads: the news not seen yet
 * and, in the installed app, a closed Pokédex that waits for a tap while the app
 * loads behind it.
 *
 * It is static markup: `data-news`, `data-launch` and `data-dex` on <html> choose
 * what shows and move it (lib/launch.ts sets them; styles/news.css and
 * styles/dex.css draw it).
 */
export function LaunchSplash() {
  return (
    <div className="launch">
      <button type="button" className="dex">
        <KantoCover />
        <SinnohCover />
        <RotomCover />
        <UltraCover />
        <span className="dex-hint">
          <EveryLanguage text={HINT} />
        </span>
      </button>
      <NewsScreen />
    </div>
  );
}
