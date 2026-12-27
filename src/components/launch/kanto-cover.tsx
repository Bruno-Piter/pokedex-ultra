const LEDS = [
  { x: 0, color: "#ff5a4f" },
  { x: 22, color: "#ffd23b" },
  { x: 44, color: "#4fd66a" },
];

/** Red clamshell with the big lens; the lid swings open to the right. */
export function KantoCover() {
  return (
    <span className="dex-cover dex-kanto" aria-hidden>
      <span className="k-base dex-move">
        <span className="k-screen dex-screen">
          <span className="dex-screen-off dex-move" />
        </span>

        <svg viewBox="0 0 340 96" className="k-controls">
          <circle cx="30" cy="38" r="19" fill="#2c1418" />
          <circle cx="29" cy="36" r="16" fill="#41222a" />
          <rect x="70" y="16" width="46" height="9" rx="4.5" fill="#ff8a3c" />
          <rect x="126" y="16" width="46" height="9" rx="4.5" fill="#3aa0f2" />
          <rect x="70" y="38" width="102" height="46" rx="8" fill="#15602f" />
          <rect x="73" y="41" width="96" height="40" rx="6" fill="#53c774" />
          <path d="M80 52h50M80 62h72M80 72h38" stroke="#15602f" strokeWidth="3.4" strokeLinecap="round" />
          <path
            d="M256 8h28a5 5 0 0 1 5 5v20h20a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5h-20v20a5 5 0 0 1-5 5h-28a5 5 0 0 1-5-5V65h-20a5 5 0 0 1-5-5V38a5 5 0 0 1 5-5h20V13a5 5 0 0 1 5-5Z"
            fill="#2c1418"
          />
          <circle cx="270" cy="49" r="9" fill="#41222a" />
        </svg>

        <svg viewBox="0 0 200 110" className="k-top">
          <defs>
            <radialGradient id="k-lens" cx="0.36" cy="0.3" r="0.82">
              <stop offset="0" stopColor="#d6f8ff" />
              <stop offset="0.34" stopColor="#52c9ff" />
              <stop offset="0.78" stopColor="#0f6fdc" />
              <stop offset="1" stopColor="#0a4aa8" />
            </radialGradient>
            <linearGradient id="k-ring" x1="0" y1="0" x2="0.7" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#c8ccd6" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="57" r="43" fill="#5e0912" fillOpacity="0.45" />
          <circle cx="50" cy="54" r="42" fill="url(#k-ring)" stroke="#6b0c17" strokeWidth="2.5" />
          <circle cx="50" cy="54" r="32" fill="url(#k-lens)" stroke="#0b3f86" strokeWidth="2" />
          <path d="M31 47a21 21 0 0 1 17-16c5-.7 6.6 4 1.8 5.6A20 20 0 0 0 37 49c-1.8 4-7.4 2.6-6-2Z" fill="#fff" fillOpacity="0.85" />
          <circle className="k-lens-light dex-move" cx="50" cy="54" r="32" fill="#e6fbff" />
          <g transform="translate(116 27)">
            {LEDS.map(({ x, color }, index) => (
              <g key={color} transform={`translate(${x} 0)`}>
                <circle r="8" fill="#5e0912" />
                <circle r="6.3" fill={color} />
                <circle cx="-1.8" cy="-2" r="1.9" fill="#fff" fillOpacity="0.75" />
                <circle className={`k-led k-led-${index + 1} dex-move`} r="6.3" fill={color} />
              </g>
            ))}
          </g>
        </svg>
      </span>

      <span className="k-lid dex-move">
        <span className="k-lid-edge" />
        <span className="k-lid-face">
          <svg viewBox="0 0 300 300" className="k-emblem" fill="none">
            <g stroke="#fff" strokeOpacity="0.2" strokeWidth="5" transform="translate(0 3)">
              <circle cx="150" cy="150" r="128" />
              <circle cx="150" cy="150" r="42" />
              <path d="M22 150h86M192 150h86" />
            </g>
            <g stroke="#7d0a18" strokeOpacity="0.5" strokeWidth="5">
              <circle cx="150" cy="150" r="128" />
              <circle cx="150" cy="150" r="42" />
              <path d="M22 150h86M192 150h86" />
            </g>
          </svg>
          <svg viewBox="0 0 40 48" className="k-arrow">
            <path
              d="M33 6 8 21.5c-2 1.3-2 3.7 0 5L33 42c2 1.2 4 .2 4-2V8c0-2.2-2-3.2-4-2Z"
              fill="#ffd33d"
              stroke="#8a2a10"
              strokeWidth="2.5"
            />
          </svg>
          <span className="k-hinge" />
        </span>
        <span className="k-shade dex-move" />
      </span>
    </span>
  );
}
