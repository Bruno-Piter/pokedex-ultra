const SIDES = 8;

/** Point of a regular polygon around the centre of a 300×300 canvas. */
function vertex(radius: number, index: number, twist = 0) {
  const angle = ((index + twist) / SIDES) * 2 * Math.PI - Math.PI / 2;
  return `${(150 + radius * Math.cos(angle)).toFixed(1)} ${(150 + radius * Math.sin(angle)).toFixed(1)}`;
}

/** Facets of a brilliant cut seen from above, lit from the top left. */
const FACETS = Array.from({ length: SIDES }, (_, index) => {
  const light = (Math.cos(((index - 6.5) / SIDES) * 2 * Math.PI) + 1) / 2;
  const shade = (offset: number) => {
    const level = Math.min(1, Math.max(0, light + offset));
    return `hsl(${(212 - level * 18).toFixed(0)} ${(78 + level * 18).toFixed(0)}% ${(36 + level * 48).toFixed(0)}%)`;
  };
  return {
    crown: `M${vertex(55, index)}L${vertex(55, index + 1)}L${vertex(36, index, 0.5)}Z`,
    star: `M${vertex(55, index)}L${vertex(36, index, 0.5)}L${vertex(36, index, -0.5)}Z`,
    crownFill: shade(0.08),
    starFill: shade(-0.16),
  };
});
const TABLE = `M${Array.from({ length: SIDES }, (_, index) => vertex(36, index, 0.5)).join("L")}Z`;

/** Silver clamshell with two screens and a diamond on the lid, which flips up. */
export function SinnohCover() {
  return (
    <span className="dex-cover dex-sinnoh" aria-hidden>
      <span className="s-half s-upper dex-move">
        <span className="s-screen dex-screen">
          <span className="dex-screen-off dex-move" />
        </span>
        <span className="s-speaker s-speaker-left" />
        <span className="s-speaker s-speaker-right" />
      </span>
      <span className="s-half s-lower dex-move">
        <span className="s-barrel" />
        <span className="s-screen dex-screen">
          <span className="dex-screen-off dex-move" />
        </span>
        <svg viewBox="0 0 340 84" className="s-controls">
          <path
            d="M46 8h16a4 4 0 0 1 4 4v18h18a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H66v18a4 4 0 0 1-4 4H46a4 4 0 0 1-4-4V54H24a4 4 0 0 1-4-4V34a4 4 0 0 1 4-4h18V12a4 4 0 0 1 4-4Z"
            fill="#4b566f"
          />
          <circle cx="54" cy="42" r="7" fill="#5d6a86" />
          <circle cx="170" cy="42" r="25" fill="#9aa7c2" />
          <circle cx="170" cy="42" r="21" fill="#fff" />
          <path d="M149 42a21 21 0 0 1 42 0Z" fill="#d9588f" />
          <path d="M149 42h42" stroke="#4b566f" strokeWidth="4" />
          <circle cx="170" cy="42" r="7" fill="#fff" stroke="#4b566f" strokeWidth="4" />
          <circle cx="286" cy="14" r="10" fill="#d9588f" />
          <circle cx="286" cy="70" r="10" fill="#2f86d6" />
          <circle cx="258" cy="42" r="10" fill="#7b89a6" />
          <circle cx="314" cy="42" r="10" fill="#7b89a6" />
        </svg>
      </span>

      <span className="s-lid dex-move">
        <span className="s-hinge" />
        <svg viewBox="0 0 300 300" className="s-emblem">
          <defs>
            {/* In canvas units: a straight line has no box for a relative gradient. */}
            <linearGradient id="s-ring" gradientUnits="userSpaceOnUse" x1="50" y1="20" x2="250" y2="280">
              <stop offset="0" stopColor="#ffe3f0" />
              <stop offset="0.4" stopColor="#ea8db8" />
              <stop offset="0.62" stopColor="#c04f86" />
              <stop offset="1" stopColor="#f3b3d0" />
            </linearGradient>
            <radialGradient id="s-pearl" cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.45" stopColor="#ffd9e9" />
              <stop offset="1" stopColor="#d98bb1" />
            </radialGradient>
          </defs>
          <circle cx="150" cy="153" r="126" fill="none" stroke="#6b7a9c" strokeOpacity="0.35" strokeWidth="15" />
          <path d="M20 153h58M222 153h58" stroke="#6b7a9c" strokeOpacity="0.35" strokeWidth="13" />
          <path d="M20 150h58M222 150h58" stroke="url(#s-ring)" strokeWidth="13" />
          <circle cx="150" cy="150" r="126" fill="none" stroke="url(#s-ring)" strokeWidth="14" />
          <circle cx="150" cy="150" r="121" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" />
          <circle cx="150" cy="150" r="70" fill="#f7f9fe" stroke="url(#s-ring)" strokeWidth="6" />
          {[0, 1, 2, 3].map((index) => (
            <circle
              key={index}
              cx={150 + 126 * Math.cos(((index + 0.5) * Math.PI) / 2)}
              cy={150 + 126 * Math.sin(((index + 0.5) * Math.PI) / 2)}
              r="13"
              fill="url(#s-pearl)"
              stroke="#b9628f"
              strokeWidth="1.5"
            />
          ))}
          <g stroke="#e9f8ff" strokeOpacity="0.55" strokeWidth="0.8" strokeLinejoin="round">
            {FACETS.map((facet) => (
              <g key={facet.crown}>
                <path d={facet.star} fill={facet.starFill} />
                <path d={facet.crown} fill={facet.crownFill} />
              </g>
            ))}
            <path d={TABLE} fill="#8fdcff" />
          </g>
          <path d="M126 122 168 118 132 166Z" fill="#fff" fillOpacity="0.5" />
          <path
            className="s-glint dex-move"
            d="M150 62c3 58 30 85 88 88-58 3-85 30-88 88-3-58-30-85-88-88 58-3 85-30 88-88Z"
            fill="#fff"
          />
        </svg>
        <span className="s-latch">
          <span className="s-led dex-move" />
        </span>
        <span className="s-sheen" />
      </span>
    </span>
  );
}
