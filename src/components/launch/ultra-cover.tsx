const BLADES = 6;
/** Longer than any screen: the drawing is 1000 units wide or tall. */
const REACH = 1600;

const point = (degrees: number, radius: number) => {
  const angle = (degrees * Math.PI) / 180;
  return `${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`;
};

/** 120° wedge along its own axis; six of them, 60° apart, close like a camera shutter. */
const BLADE = `M0 0L${point(0, REACH)}L${point(60, REACH)}L${point(120, REACH)}Z`;

const TICKS = Array.from({ length: 72 }, (_, index) => {
  const long = index % 6 === 0;
  return `M${point(index * 5, long ? 150 : 157)}L${point(index * 5, 166)}`;
}).join("");

/** Black glass with a ring of light: the shutter opens and a line scans the screen. */
export function UltraCover() {
  return (
    <span className="dex-cover dex-ultra" aria-hidden>
      <svg viewBox="-500 -500 1000 1000" preserveAspectRatio="xMidYMid slice" className="u-shutter">
        <defs>
          <linearGradient id="u-blade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="330" y2="420">
            <stop offset="0" stopColor="#1d2650" />
            <stop offset="0.3" stopColor="#0f1530" />
            <stop offset="1" stopColor="#070a18" />
          </linearGradient>
          <linearGradient id="u-edge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="620" y2="0">
            <stop offset="0" stopColor="#58f0ff" />
            <stop offset="0.45" stopColor="#8b6bff" stopOpacity="0.8" />
            <stop offset="1" stopColor="#8b6bff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="u-twist dex-move">
          {Array.from({ length: BLADES }, (_, index) => (
            <g key={index} transform={`rotate(${index * 60 - 90})`}>
              <g className="u-blade dex-move">
                <path d={BLADE} fill="url(#u-blade)" />
                <path d={`M0 0H${REACH}`} stroke="url(#u-edge)" strokeWidth="3" />
              </g>
            </g>
          ))}
        </g>
      </svg>

      <span className="u-core dex-move">
        <span className="u-halo" />
        <svg viewBox="-200 -200 400 400" className="u-ring">
          <defs>
            <linearGradient id="u-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#7ff6ff" />
              <stop offset="0.5" stopColor="#33c8ff" />
              <stop offset="1" stopColor="#b26bff" />
            </linearGradient>
            <radialGradient id="u-glass" cx="0.38" cy="0.3" r="0.85">
              <stop offset="0" stopColor="#3b4c9a" />
              <stop offset="0.45" stopColor="#141b40" />
              <stop offset="1" stopColor="#060919" />
            </radialGradient>
          </defs>
          <circle r="178" fill="#070a18" fillOpacity="0.85" />
          <g className="u-ticks">
            <path d={TICKS} stroke="#8fdcff" strokeOpacity="0.7" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <circle r="132" fill="url(#u-glass)" />
          <circle r="132" fill="none" stroke="url(#u-ring)" strokeWidth="9" />
          <g className="u-arc">
            <path
              d={`M${point(-150, 185)}A185 185 0 0 1 ${point(-60, 185)}M${point(30, 185)}A185 185 0 0 1 ${point(120, 185)}`}
              fill="none"
              stroke="url(#u-ring)"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
          <path
            d={`M${point(-90, 62)}${[-30, 30, 90, 150, 210].map((angle) => `L${point(angle, 62)}`).join("")}Z`}
            fill="none"
            stroke="url(#u-ring)"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <path d="M-54 0h30M24 0h30" stroke="url(#u-ring)" strokeWidth="7" strokeLinecap="round" />
          <circle className="u-eye" r="21" fill="#dffcff" />
          <path d="M-84-62A104 104 0 0 1-18-100" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="9" strokeLinecap="round" />
        </svg>
      </span>
      <span className="u-scan dex-move" />
    </span>
  );
}
