/** Body with a hole where the screen is; the HTML element behind it is the screen. */
const BODY =
  "M74 82C98 64 202 64 226 82c34 18 50 62 50 116v84c0 40-24 62-60 66H84c-36-4-60-26-60-66v-84C24 144 40 100 74 82Z" +
  "M60 172a18 18 0 0 0-18 18v100a18 18 0 0 0 18 18h180a18 18 0 0 0 18-18V190a18 18 0 0 0-18-18Z";
const SCREEN_EDGE =
  "M60 172h180a18 18 0 0 1 18 18v100a18 18 0 0 1-18 18H60a18 18 0 0 1-18-18V190a18 18 0 0 1 18-18Z";
const BOLT = "M150 2 122 50l20-3-9 38 44-52-21 4 15-35Z";
const ARM = "M30 188-4 158l12 32-30 14 32 6-10 34 38-26Z";

const EYES = [104, 196];

/** A sleeping Rotom that wakes up, jumps and lets the app out of its screen. */
export function RotomCover() {
  return (
    <span className="dex-cover dex-rotom" aria-hidden>
      <span className="r-zoom dex-move">
        <span className="r-jump dex-move">
          <span className="r-float">
            <span className="r-screen dex-screen">
              <span className="dex-screen-off dex-move" />
            </span>
            <svg viewBox="0 0 300 380" className="r-body">
              <defs>
                <linearGradient id="r-shell" x1="0.2" y1="0" x2="0.75" y2="1">
                  <stop offset="0" stopColor="#ffae52" />
                  <stop offset="0.38" stopColor="#ff7436" />
                  <stop offset="1" stopColor="#dd3322" />
                </linearGradient>
                <linearGradient id="r-plasma" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#e8fdff" />
                  <stop offset="1" stopColor="#35c4ff" />
                </linearGradient>
                <radialGradient id="r-iris" cx="0.4" cy="0.32" r="0.8">
                  <stop offset="0" stopColor="#7fdcff" />
                  <stop offset="0.55" stopColor="#1f86f5" />
                  <stop offset="1" stopColor="#0c3fa8" />
                </radialGradient>
              </defs>

              <g fill="url(#r-plasma)" stroke="#0e5da0" strokeWidth="4" strokeLinejoin="round">
                <path className="r-bolt" d={BOLT} />
                <g className="r-arm r-arm-left dex-move">
                  <path d={ARM} />
                </g>
                <g transform="matrix(-1 0 0 1 300 0)">
                  <g className="r-arm r-arm-right dex-move">
                    <path d={ARM} />
                  </g>
                </g>
                <path d="m100 342 6 34 16-20 8 18 6-30ZM200 342l-6 34-16-20-8 18-6-30Z" />
              </g>

              <path d={BODY} fillRule="evenodd" fill="url(#r-shell)" stroke="#7c1a1c" strokeWidth="5" />
              <path
                d="M66 104c22-20 62-26 88-24 8 .6 8 8 0 9-34 2-58 10-76 28-8 8-20-4-12-13Z"
                fill="#fff"
                fillOpacity="0.38"
              />
              <path d={SCREEN_EDGE} fill="none" stroke="#3b0f18" strokeWidth="8" />
              <path d={SCREEN_EDGE} fill="none" stroke="#8fe9ff" strokeOpacity="0.55" strokeWidth="1.5" />
              <circle cx="72" cy="328" r="6" fill="#ffd84d" stroke="#7c1a1c" strokeWidth="2.5" />
              <circle cx="92" cy="328" r="6" fill="#8fe9ff" stroke="#7c1a1c" strokeWidth="2.5" />
              <path d="M186 328h42" stroke="#7c1a1c" strokeWidth="5" strokeLinecap="round" />

              <g className="r-asleep dex-move" fill="none" stroke="#5c1216" strokeWidth="6.5" strokeLinecap="round">
                {EYES.map((x) => (
                  <path key={x} d={`M${x - 20} 128q20 17 40 0`} />
                ))}
                <path d="M142 146q8 6 16 0" strokeWidth="5" />
              </g>
              <g className="r-awake dex-move">
                {EYES.map((x) => (
                  <g key={x}>
                    <ellipse cx={x} cy="128" rx="22" ry="25" fill="#f3fdff" stroke="#5c1216" strokeWidth="4.5" />
                    <circle cx={x} cy="129" r="15" fill="url(#r-iris)" />
                    <circle cx={x} cy="130" r="7" fill="#062457" />
                    <circle cx={x - 6} cy="121" r="5" fill="#fff" />
                  </g>
                ))}
                <path d="M136 142q14 17 28 0Z" fill="#5c1216" stroke="#5c1216" strokeWidth="4" strokeLinejoin="round" />
              </g>
            </svg>
            <span className="r-sparks dex-move">
              <svg viewBox="0 0 300 380" fill="#ffe25a" stroke="#d07a00" strokeWidth="2.5" strokeLinejoin="round">
                <path d="m20 84 20-16-4 16 14-2-20 22 4-16ZM262 60l22 8-15 6 11 10-28-8 14-7ZM-14 292l22-8-8 14 14 3-26 12 8-14ZM300 270l14 18-15-4 1 14-14-22 13 5Z" />
              </svg>
            </span>
          </span>
        </span>
      </span>
      <span className="r-zzz dex-move">
        {[0, 1, 2].map((index) => (
          <svg key={index} viewBox="0 0 24 24" className="r-z">
            <path
              d="M5 5h14L5 19h14"
              fill="none"
              stroke="#8fe9ff"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ))}
      </span>
    </span>
  );
}
