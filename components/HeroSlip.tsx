import Kotori from "./Kotori";

// Home hero picture: our own omikuji slip (drawn in SVG, no photo) with ことり perched on top.
// Cream paper and wine ink in both themes, like a real slip glowing in the dark.
const INK = "#8e1b35";
const GOLD = "#c99545";

function Corner({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`} fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round">
      <path d="M0 14 V3 Q0 0 3 0 H14" />
      <path d="M5 11 Q5 5 11 5" />
    </g>
  );
}

export default function HeroSlip() {
  return (
    <div className="hero-slip relative mx-auto w-32 md:w-56">
      {/* a second, folded slip behind for depth */}
      <div className="hero-slip-back absolute inset-0" aria-hidden="true" />
      {/* cord tied through the top, with a tassel */}
      <svg viewBox="0 0 60 140" className="hero-tassel absolute -left-5 top-4 w-8 md:-left-7 md:w-11" aria-hidden="true" focusable="false">
        <path d="M44 6 C 26 0, 10 10, 22 24 C 30 34, 18 44, 22 58" fill="none" stroke="#b3264a" strokeWidth="3" strokeLinecap="round" />
        <path d="M44 6 C 30 4, 18 12, 26 22" fill="none" stroke="#f3d58e" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="22" cy="60" r="5" fill="#c99545" />
        <path d="M17 64 L15 112 M20 65 L19 116 M22 65 L22 118 M25 65 L26 116 M28 64 L30 112" stroke="#b3264a" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="16" y="68" width="12" height="5" rx="2" fill="#c99545" />
      </svg>
      <svg viewBox="0 0 160 400" className="relative h-auto w-full drop-shadow-[0_18px_30px_rgba(42,7,16,0.35)]" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="slip-paper" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fffdf7" />
            <stop offset="1" stopColor="#f6ecdb" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="156" height="396" rx="6" fill="url(#slip-paper)" />
        {/* washi fibres */}
        <g stroke="#e8dcc6" strokeWidth="0.8" fill="none" opacity="0.9">
          <path d="M20 40 q20 -4 40 2" />
          <path d="M100 120 q16 4 34 -2" />
          <path d="M26 250 q24 6 44 0" />
          <path d="M90 300 q18 -5 40 3" />
        </g>
        {/* double frame */}
        <rect x="12" y="12" width="136" height="376" rx="3" fill="none" stroke={INK} strokeWidth="2" />
        <rect x="18" y="18" width="124" height="364" rx="2" fill="none" stroke={GOLD} strokeWidth="1" />
        <Corner x={22} y={22} r={0} />
        <Corner x={138} y={22} r={90} />
        <Corner x={138} y={378} r={180} />
        <Corner x={22} y={378} r={270} />
        {/* our seal: rose wax with a heart and a little wing */}
        <g transform="translate(80 72)">
          <circle r="25" fill="#b3264a" />
          <circle r="20" fill="none" stroke="#f3d58e" strokeWidth="1.2" />
          <path d="M0 11 C-9 5 -12 0 -12 -4 C-12 -8 -9 -10 -6 -10 C-3 -10 -1 -8 0 -6 C1 -8 3 -10 6 -10 C9 -10 12 -8 12 -4 C12 0 9 5 0 11 Z" fill="#fbe7c6" />
          <path d="M12 -6 C17 -10 20 -8 21 -5 C18 -5 16 -3 13 -2" fill="#fbe7c6" />
        </g>
        {/* 恋みくじ, written top to bottom */}
        {["恋", "み", "く", "じ"].map((c, i) => (
          <text key={c} x="80" y={150 + i * 52} textAnchor="middle" fontSize="44" fontWeight="800" fill={INK} className="font-display">
            {c}
          </text>
        ))}
        <line x1="44" y1="330" x2="116" y2="330" stroke={GOLD} strokeWidth="1" />
        <text x="80" y="356" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK} letterSpacing="2" className="font-display">
          恋ことみくじ
        </text>
      </svg>
      <span className="hero-slip-shine" aria-hidden="true" />
      <div className="absolute -right-9 -top-10 w-20 md:-right-14 md:-top-16 md:w-32">
        <div className="kotori-bob">
          <Kotori mood="happy" carry="letter" className="hero-bird h-auto w-full" />
        </div>
      </div>
    </div>
  );
}
