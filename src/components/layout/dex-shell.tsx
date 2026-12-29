import { ScrollRail } from "@/components/layout/scroll-rail";

/**
 * Body of the current Pokédex around the app, whose pages scroll inside its
 * screen. The header and the dock are the top and the bottom of the device;
 * this adds the sides, with the scrollbar on the right one, and, on desktop, the
 * strip of controls below the screen.
 * Everything is drawn by styles/shell.css.
 */
export function DexShell() {
  return (
    <div className="shell" aria-hidden>
      <ScrollRail />
      <div className="shell-base">
        <span className="shell-lip shell-lip-bottom" />
        <span className="shell-controls" />
      </div>
    </div>
  );
}
