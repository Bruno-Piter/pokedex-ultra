import { POKEBALL_SHAPES, PokeballGradients } from "@/components/brand/pokeball";

/**
 * Opening of the installed app. It starts as an exact continuation of the
 * system splash screen (same color, same Poké Ball), then the ball opens and
 * the two halves of the screen slide away. CSS only: it plays before
 * JavaScript loads and never blocks touches (see styles/launch.css).
 */
export function LaunchSplash() {
  return (
    <div className="launch" aria-hidden>
      <div className="launch-half launch-top">
        <svg viewBox="0 0 100 50" className="launch-ball">
          <PokeballGradients prefix="launch" />
          <path fill="url(#launch-top)" d={POKEBALL_SHAPES.top} />
          <path fill="#fff" fillOpacity="0.4" d={POKEBALL_SHAPES.gloss} />
        </svg>
      </div>
      <div className="launch-half launch-bottom">
        <svg viewBox="0 50 100 50" className="launch-ball">
          <path fill="url(#launch-bottom)" d={POKEBALL_SHAPES.bottom} />
        </svg>
      </div>
      <span className="launch-lens" />
    </div>
  );
}

/** Skips the opening when the page reloads inside the same app session. */
export const LAUNCH_SCRIPT = `try{if(sessionStorage.getItem("launched"))document.documentElement.dataset.launched="";sessionStorage.setItem("launched","1")}catch{}`;
