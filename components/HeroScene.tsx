// Home hero background (original, no photos): soft moving light (aurora blobs in wine, gold
// and rose), a fine 青海波 (seigaiha wave) pattern and a few gold sparkles.
// Colors come from CSS variables, so it follows light/dark theme (globals.css: .hero-bg).
// Only transform/opacity move, and everything stops with "reduce motion".

// x%, y%, size(px), delay(s)
const SPARKLES: [number, number, number, number][] = [
  [8, 18, 14, 0],
  [46, 12, 10, 1.4],
  [58, 70, 12, 2.2],
  [92, 22, 16, 0.7],
  [84, 78, 10, 3],
  [30, 84, 9, 1.9],
];

// Falling petals: x%, size(px), duration(s), delay(s), drift(px)
const PETALS: [number, number, number, number, number][] = [
  [6, 12, 13, 0, 40],
  [18, 9, 16, 4, -30],
  [33, 11, 14, 8, 50],
  [52, 8, 18, 2, -40],
  [64, 13, 15, 6, 30],
  [76, 10, 17, 10, -50],
  [88, 12, 14, 3, 35],
  [95, 8, 19, 9, -25],
];

export default function HeroScene() {
  return (
    <div className="hero-bg pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="hero-blob hero-blob-1" />
      <div className="hero-blob hero-blob-2" />
      <div className="hero-blob hero-blob-3" />

      <svg className="absolute inset-0 h-full w-full" focusable="false">
        <defs>
          <pattern id="seigaiha" width="48" height="24" patternUnits="userSpaceOnUse">
            <g fill="none" style={{ stroke: "var(--hero-pattern)" }} strokeWidth="1">
              {[22, 16, 10, 4].map((r) => (
                <g key={r}>
                  <circle cx="24" cy="24" r={r} />
                  <circle cx="0" cy="12" r={r} />
                  <circle cx="48" cy="12" r={r} />
                </g>
              ))}
            </g>
          </pattern>
          <linearGradient id="hero-pattern-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.15" />
            <stop offset="1" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <mask id="hero-pattern-mask">
            <rect width="100%" height="100%" fill="url(#hero-pattern-fade)" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#seigaiha)" mask="url(#hero-pattern-mask)" />
      </svg>

      {PETALS.map(([x, s, dur, d, drift]) => (
        <svg
          key={`p${x}`}
          viewBox="0 0 20 20"
          className="hero-petal absolute"
          style={{ left: `${x}%`, width: s, height: s, animationDuration: `${dur}s`, animationDelay: `-${d}s`, "--drift": `${drift}px` } as React.CSSProperties}
          focusable="false"
        >
          <path d="M10 19 C3 14 1 9 2 5 C3 2 6 1 8 3 L10 6 L12 3 C14 1 17 2 18 5 C19 9 17 14 10 19 Z" style={{ fill: "var(--hero-petal)" }} />
        </svg>
      ))}

      {SPARKLES.map(([x, y, s, d]) => (
        <svg
          key={`${x}-${y}`}
          viewBox="0 0 20 20"
          className="hero-sparkle absolute"
          style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s` }}
          focusable="false"
        >
          <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z" style={{ fill: "var(--hero-sparkle)" }} />
        </svg>
      ))}
    </div>
  );
}
