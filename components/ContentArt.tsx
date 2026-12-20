// Original decorative illustrations for the content pages.
// Hand-drawn inline SVG in the site palette (wine #590d22 + gold), one
// distinct scene per placement. No stock photos, no competitor art.
// Inline SVG keeps files tiny; the figure reserves its aspect ratio so
// there is no layout shift, and it renders identically in light/dark.

export type ArtVariant =
  | "home-letter" | "home-seal" | "home-sakura"
  | "aisho-pair" | "aisho-rhythm" | "aisho-thread"
  | "calendar-taian" | "calendar-moon" | "calendar-date"
  | "signs-heart" | "signs-chat" | "signs-steps"
  | "lovetype-birds" | "lovetype-axes" | "lovetype-friends"
  | "words-book" | "words-chat" | "words-moon"
  | "soulmate-stars" | "soulmate-elements" | "soulmate-thread"
  | "shinnen-sunrise" | "shinnen-slip" | "shinnen-seasons"
  | "season-snow" | "season-bamboo" | "season-sakura"
  | "print-slips" | "print-scissors" | "print-festival"
  | "kataomoi-letter" | "kataomoi-distance" | "kataomoi-sunrise"
  | "fukuen-thread" | "fukuen-rest" | "fukuen-dawn";

type Scene = { from: string; to: string; motif: string; flip?: boolean };

const SCENES: Record<ArtVariant, Scene> = {
  "home-letter": { from: "#590d22", to: "#8a1c3f", motif: "letter" },
  "home-seal": { from: "#3d0a1c", to: "#590d22", motif: "seal" },
  "home-sakura": { from: "#6d1230", to: "#a63a5e", motif: "sakura" },
  "aisho-pair": { from: "#590d22", to: "#7c2d4e", motif: "pair" },
  "aisho-rhythm": { from: "#40204a", to: "#590d22", motif: "waves" },
  "aisho-thread": { from: "#590d22", to: "#93506b", motif: "thread" },
  "calendar-taian": { from: "#590d22", to: "#8a5a1c", motif: "calendar" },
  "calendar-moon": { from: "#241433", to: "#590d22", motif: "moon" },
  "calendar-date": { from: "#6d1230", to: "#b06a3b", motif: "date" },
  "signs-heart": { from: "#590d22", to: "#a63a5e", motif: "heart" },
  "signs-chat": { from: "#40204a", to: "#7c2d4e", motif: "chat" },
  "signs-steps": { from: "#590d22", to: "#93506b", motif: "steps", flip: true },
  "lovetype-birds": { from: "#590d22", to: "#8a1c3f", motif: "birds" },
  "lovetype-axes": { from: "#241433", to: "#590d22", motif: "axes" },
  "lovetype-friends": { from: "#6d1230", to: "#a63a5e", motif: "pair", flip: true },
  "words-book": { from: "#3d0a1c", to: "#6d3a1c", motif: "book" },
  "words-chat": { from: "#590d22", to: "#7c2d4e", motif: "chat", flip: true },
  "words-moon": { from: "#241433", to: "#40204a", motif: "moon", flip: true },
  "soulmate-stars": { from: "#1d1030", to: "#590d22", motif: "stars" },
  "soulmate-elements": { from: "#40204a", to: "#8a5a1c", motif: "elements" },
  "soulmate-thread": { from: "#590d22", to: "#40204a", motif: "thread", flip: true },
  "shinnen-sunrise": { from: "#590d22", to: "#c97b3d", motif: "sunrise" },
  "shinnen-slip": { from: "#3d0a1c", to: "#590d22", motif: "slip" },
  "shinnen-seasons": { from: "#40204a", to: "#93506b", motif: "seasons" },
  "season-snow": { from: "#2b2a4a", to: "#590d22", motif: "snow" },
  "season-bamboo": { from: "#1e3a2f", to: "#590d22", motif: "bamboo" },
  "season-sakura": { from: "#6d1230", to: "#c97b8a", motif: "sakura", flip: true },
  "print-slips": { from: "#590d22", to: "#8a5a1c", motif: "slips" },
  "print-scissors": { from: "#40204a", to: "#590d22", motif: "scissors" },
  "print-festival": { from: "#6d1230", to: "#c97b3d", motif: "festival" },
  "kataomoi-letter": { from: "#590d22", to: "#93506b", motif: "letter", flip: true },
  "kataomoi-distance": { from: "#241433", to: "#7c2d4e", motif: "distance" },
  "kataomoi-sunrise": { from: "#590d22", to: "#b06a3b", motif: "sunrise", flip: true },
  "fukuen-thread": { from: "#3d0a1c", to: "#7c2d4e", motif: "thread" },
  "fukuen-rest": { from: "#241433", to: "#40204a", motif: "moon" },
  "fukuen-dawn": { from: "#40204a", to: "#c97b3d", motif: "sunrise" },
};

const GOLD = "#e2b86b";
const CREAM = "#fff4ee";
const PINK = "#e98aa6";

function Stars() {
  const pts: Array<[number, number, number]> = [
    [40, 36, 3], [110, 70, 2], [180, 30, 2.5], [620, 40, 3], [700, 84, 2],
    [760, 34, 2.5], [90, 150, 2], [720, 160, 2], [250, 52, 1.8], [560, 60, 1.8],
  ];
  return (
    <g fill={GOLD}>
      {pts.map(([x, y, r], i) => (
        <path key={i} d={`M${x} ${y - r * 2.4} L${x + r} ${y - r} L${x + r * 2.4} ${y} L${x + r} ${y + r} L${x} ${y + r * 2.4} L${x - r} ${y + r} L${x - r * 2.4} ${y} L${x - r} ${y - r} Z`} opacity="0.85" />
      ))}
    </g>
  );
}

function Petals() {
  const pts: Array<[number, number, number]> = [
    [70, 50, 14], [150, 110, 10], [640, 60, 12], [720, 130, 9], [230, 40, 8], [580, 150, 8],
  ];
  return (
    <g fill={PINK} opacity="0.75">
      {pts.map(([x, y, s], i) => (
        <path key={i} transform={`rotate(${i * 37} ${x} ${y})`} d={`M${x} ${y - s} Q${x + s} ${y - s / 3} ${x} ${y + s} Q${x - s} ${y - s / 3} ${x} ${y - s} Z`} />
      ))}
    </g>
  );
}

function Bird({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-34 6 L-58 -8 L-50 8 L-60 18 L-32 14 Z" fill={PINK} />
      <ellipse cx="0" cy="0" rx="38" ry="32" fill="#f6c6d4" />
      <ellipse cx="8" cy="10" rx="24" ry="19" fill={CREAM} />
      <path d="M-16 -6 Q4 -20 16 -4 Q2 8 -16 -6 Z" fill={PINK} />
      <circle cx="20" cy="-12" r="4.4" fill="#2b1630" />
      <circle cx="21.6" cy="-13.6" r="1.4" fill="#fff" />
      <path d="M36 -10 L50 -5 L36 1 Z" fill={GOLD} />
      <path d="M-4 -31 Q0 -42 8 -44 Q6 -34 2 -30 Z" fill={GOLD} />
      <circle cx="28" cy="-2" r="5" fill={PINK} opacity="0.65" />
    </g>
  );
}

function Envelope({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-78" y="-48" width="156" height="96" rx="10" fill={CREAM} />
      <path d="M-78 -40 L0 18 L78 -40" fill="none" stroke="#e7b9c6" strokeWidth="5" />
      <circle cx="0" cy="14" r="17" fill="#a4133c" />
      <path d="M0 22 C-10 12 -14 6 -8 1 C-3 -3 0 1 0 4 C0 1 3 -3 8 1 C14 6 10 12 0 22 Z" fill={GOLD} />
    </g>
  );
}

function Heart({ x, y, s = 1, fill = "#d6305a" }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 34 C-38 6 -48 -14 -30 -28 C-16 -39 -2 -30 0 -18 C2 -30 16 -39 30 -28 C48 -14 38 6 0 34 Z" fill={fill} />
  );
}

function Motif({ kind }: { kind: string }) {
  switch (kind) {
    case "letter":
      return (<g><Envelope x={400} y={118} /><Bird x={238} y={86} s={0.9} /><Heart x={566} y={66} s={0.55} fill={PINK} /></g>);
    case "seal":
      return (<g><circle cx="400" cy="112" r="72" fill="#a4133c" /><circle cx="400" cy="112" r="58" fill="none" stroke={GOLD} strokeWidth="3" strokeDasharray="6 7" /><Heart x={400} y={112} s={1.15} fill={GOLD} /><Bird x={196} y={150} s={0.8} /><Bird x={606} y={150} s={0.8} flip /></g>);
    case "sakura":
      return (<g><path d="M120 210 Q260 90 430 78" fill="none" stroke="#3d0a1c" strokeWidth="13" strokeLinecap="round" /><path d="M300 104 Q420 40 560 52" fill="none" stroke="#3d0a1c" strokeWidth="9" strokeLinecap="round" />{[150, 240, 330, 430, 520, 600].map((x, i) => (<g key={x} fill="#f6c6d4">{[0, 72, 144, 216, 288].map((a) => (<ellipse key={a} cx={x} cy={70 + (i % 3) * 22} rx="13" ry="19" transform={`rotate(${a} ${x} ${86 + (i % 3) * 22})`} />))}<circle cx={x} cy={86 + (i % 3) * 22} r="6" fill={GOLD} /></g>))}<Bird x={400} y={168} s={0.95} /></g>);
    case "pair":
      return (<g><Bird x={300} y={112} s={1.15} /><Bird x={500} y={112} s={1.15} flip /><Heart x={400} y={74} s={0.8} /></g>);
    case "birds":
      return (<g><Bird x={250} y={80} /><Bird x={400} y={128} s={1.2} flip /><Bird x={556} y={76} s={0.9} /><Heart x={400} y={48} s={0.5} fill={PINK} /></g>);
    case "waves":
      return (<g fill="none" strokeLinecap="round">{[0, 1, 2].map((i) => (<path key={i} d={`M90 ${86 + i * 38} Q190 ${48 + i * 38} 290 ${86 + i * 38} T490 ${86 + i * 38} T690 ${86 + i * 38}`} stroke={i === 1 ? PINK : GOLD} strokeWidth="6" opacity={1 - i * 0.22} />))}<Bird x={400} y={58} s={0.85} /></g>);
    case "thread":
      return (<g><path d="M150 150 C280 40 520 190 650 70" fill="none" stroke="#d6305a" strokeWidth="5" strokeLinecap="round" /><Bird x={150} y={138} s={0.95} /><Bird x={650} y={82} s={0.95} flip /><Heart x={400} y={104} s={0.7} /></g>);
    case "calendar":
      return (<g><rect x="292" y="34" width="216" height="158" rx="14" fill={CREAM} /><rect x="292" y="34" width="216" height="40" rx="14" fill="#a4133c" />{[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => (<circle key={`${r}-${c}`} cx={322 + c * 26} cy={98 + r * 24} r={r === 1 && c === 3 ? 11 : 5} fill={r === 1 && c === 3 ? GOLD : "#d8b7c2"} />)))}<Heart x={400} y={122} s={0.34} /><Bird x={196} y={150} s={0.85} /></g>);
    case "date":
      return (<g><rect x="300" y="40" width="200" height="146" rx="14" fill={CREAM} /><rect x="300" y="40" width="200" height="38" rx="14" fill="#a4133c" /><Heart x={400} y={128} s={1.05} /><Bird x={596} y={148} s={0.85} flip /></g>);
    case "moon":
      return (<g><path d="M470 34 A84 84 0 1 0 470 190 A66 66 0 1 1 470 34 Z" fill={GOLD} /><Bird x={300} y={128} s={1.05} /><Heart x={196} y={70} s={0.5} fill={PINK} /></g>);
    case "heart":
      return (<g><Heart x={400} y={112} s={1.7} /><Heart x={252} y={74} s={0.6} fill={PINK} /><Heart x={552} y={146} s={0.55} fill={GOLD} /><Bird x={566} y={66} s={0.8} flip /></g>);
    case "chat":
      return (<g><rect x="196" y="52" width="250" height="82" rx="24" fill={CREAM} /><path d="M250 132 L238 162 L286 134 Z" fill={CREAM} /><Heart x={262} y={92} s={0.55} /><rect x="300" y="84" width="110" height="11" rx="5.5" fill="#d8b7c2" /><rect x="300" y="106" width="76" height="11" rx="5.5" fill="#e7ccd5" /><rect x="470" y="106" width="190" height="66" rx="22" fill="#a4133c" /><path d="M600 170 L614 198 L566 172 Z" fill="#a4133c" /><Heart x={565} y={138} s={0.5} fill={GOLD} /></g>);
    case "steps":
      return (<g>{[0, 1, 2, 3].map((i) => (<rect key={i} x={210 + i * 96} y={168 - i * 36} width="96" height="18" rx="8" fill={i === 3 ? GOLD : "#a4133c"} opacity={0.65 + i * 0.12} />))}<Bird x={560} y={52} /><Heart x={640} y={110} s={0.55} fill={PINK} /></g>);
    case "axes":
      return (<g><g stroke={GOLD} strokeWidth="5" strokeLinecap="round"><path d="M400 34 V190" /><path d="M250 112 H550" /><path d="M296 52 L504 172" opacity="0.55" /></g><Heart x={400} y={40} s={0.5} fill={PINK} /><Heart x={256} y={112} s={0.5} fill={GOLD} /><Heart x={544} y={112} s={0.5} /><Bird x={400} y={150} s={0.9} /></g>);
    case "book":
      return (<g><path d="M400 58 C340 34 262 34 206 54 V178 C262 158 340 158 400 182 C460 158 538 158 594 178 V54 C538 34 460 34 400 58 Z" fill={CREAM} /><path d="M400 58 V182" stroke="#d8b7c2" strokeWidth="5" />{[0, 1, 2].map((i) => (<g key={i} fill="#c9a3b2"><rect x="238" y={82 + i * 30} width="118" height="10" rx="5" /><rect x="444" y={82 + i * 30} width="118" height="10" rx="5" /></g>))}<Heart x={400} y={96} s={0.5} /></g>);
    case "stars":
      return (<g><Bird x={300} y={122} s={1.05} /><Bird x={504} y={122} s={1.05} flip /><path d="M300 84 Q400 20 504 84" fill="none" stroke={GOLD} strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" /><Heart x={402} y={52} s={0.6} fill={GOLD} /></g>);
    case "elements":
      return (<g>{[{ x: 250, c: "#d6305a" }, { x: 350, c: "#b06a3b" }, { x: 450, c: "#7fb3c8" }, { x: 550, c: "#8fc8a8" }].map(({ x, c }, i) => (<g key={x}><circle cx={x} cy="112" r="44" fill={c} opacity="0.9" /><circle cx={x} cy="112" r="44" fill="none" stroke={GOLD} strokeWidth="3" />{i === 0 && <path d={`M${x} 82 Q${x + 20} 112 ${x} 140 Q${x - 20} 112 ${x} 82 Z`} fill={CREAM} />}{i === 1 && <path d={`M${x - 22} 132 L${x} 92 L${x + 22} 132 Z`} fill={CREAM} />}{i === 2 && <path d={`M${x - 24} 104 Q${x} 84 ${x + 24} 104 M${x - 24} 124 Q${x} 104 ${x + 24} 124`} fill="none" stroke={CREAM} strokeWidth="6" strokeLinecap="round" />}{i === 3 && <path d={`M${x} 84 C${x + 24} 104 ${x + 18} 132 ${x} 142 C${x - 18} 132 ${x - 24} 104 ${x} 84 Z`} fill={CREAM} />}</g>))}</g>);
    case "sunrise":
      return (<g><circle cx="400" cy="168" r="66" fill={GOLD} /><path d="M90 190 H710" stroke={CREAM} strokeWidth="6" strokeLinecap="round" opacity="0.8" />{[0, 1, 2, 3, 4].map((i) => (<path key={i} d={`M${400 + Math.cos((Math.PI * (i + 1)) / 6) * 96} ${168 - Math.sin((Math.PI * (i + 1)) / 6) * 96} L${400 + Math.cos((Math.PI * (i + 1)) / 6) * 122} ${168 - Math.sin((Math.PI * (i + 1)) / 6) * 122}`} stroke={GOLD} strokeWidth="7" strokeLinecap="round" />))}<Bird x={238} y={86} s={0.9} /><Bird x={566} y={86} s={0.9} flip /></g>);
    case "slip":
      return (<g><rect x="348" y="24" width="104" height="178" rx="8" fill={CREAM} /><rect x="348" y="24" width="104" height="34" rx="8" fill="#a4133c" /><Heart x={400} y={104} s={0.75} />{[0, 1, 2].map((i) => (<rect key={i} x="372" y={140 + i * 18} width="56" height="8" rx="4" fill="#d8b7c2" />))}<Bird x={240} y={140} s={0.9} /><Bird x={562} y={140} s={0.9} flip /></g>);
    case "slips":
      return (<g>{[-16, 0, 16].map((a, i) => (<g key={a} transform={`rotate(${a} 400 200)`}><rect x={356 + (i - 1) * 8} y="34" width="88" height="168" rx="8" fill={i === 1 ? CREAM : "#f3dfe6"} /><rect x={356 + (i - 1) * 8} y="34" width="88" height="30" rx="8" fill="#a4133c" /><Heart x={400 + (i - 1) * 8} y={108} s={0.55} /></g>))}</g>);
    case "seasons":
      return (<g><circle cx="400" cy="112" r="76" fill="none" stroke={GOLD} strokeWidth="5" strokeDasharray="10 12" /><Heart x={400} y={52} s={0.55} fill={PINK} /><circle cx="476" cy="112" r="17" fill={GOLD} /><path d="M400 158 C414 176 414 192 400 202 C386 192 386 176 400 158 Z" fill="#c97b3d" /><path d="M306 92 l10 20 M316 92 l-10 20 M311 86 v32" stroke={CREAM} strokeWidth="5" strokeLinecap="round" /><Bird x={400} y={112} s={0.9} /></g>);
    case "snow":
      return (<g stroke={CREAM} strokeWidth="5" strokeLinecap="round">{[[180, 60], [300, 130], [520, 56], [630, 140], [420, 90]].map(([x, y]) => (<path key={x} d={`M${x - 16} ${y} H${x + 16} M${x} ${y - 16} V${y + 16} M${x - 11} ${y - 11} L${x + 11} ${y + 11} M${x + 11} ${y - 11} L${x - 11} ${y + 11}`} opacity="0.9" />))}<Bird x={400} y={150} s={1.05} /><Heart x={400} y={66} s={0.55} fill={PINK} /></g>);
    case "bamboo":
      return (<g>{[240, 330, 470, 560].map((x, i) => (<g key={x}><rect x={x - 13} y={i % 2 ? 30 : 8} width="26" height="196" rx="12" fill="#3f7d5c" />{[70, 124, 178].map((y) => (<path key={y} d={`M${x - 13} ${y + (i % 2 ? 22 : 0)} H${x + 13}`} stroke="#2c5a41" strokeWidth="5" />))}</g>))}<rect x="376" y="62" width="48" height="96" rx="6" fill={CREAM} transform="rotate(4 400 110)" /><Heart x={400} y={104} s={0.5} /><Bird x={400} y={186} s={0.8} /></g>);
    case "scissors":
      return (<g><rect x="508" y="34" width="92" height="160" rx="8" fill={CREAM} /><rect x="508" y="34" width="92" height="30" rx="8" fill="#a4133c" /><Heart x={554} y={110} s={0.55} /><g stroke={GOLD} strokeWidth="7" fill="none" strokeLinecap="round"><path d="M300 62 L486 158" /><path d="M300 162 L486 66" /><circle cx="272" cy="176" r="24" /><circle cx="272" cy="48" r="24" /></g><circle cx="400" cy="112" r="8" fill={PINK} /></g>);
    case "festival":
      return (<g><path d="M80 44 Q400 116 720 44" fill="none" stroke={GOLD} strokeWidth="4" />{[140, 240, 340, 440, 540, 640].map((x, i) => (<g key={x}><path d={`M${x} ${58 + Math.sin(i) * 8} v18`} stroke={GOLD} strokeWidth="3" /><ellipse cx={x} cy={104 + Math.sin(i) * 8} rx="27" ry="34" fill={i % 2 ? "#a4133c" : GOLD} /><Heart x={x} y={104 + Math.sin(i) * 8} s={0.34} fill={CREAM} /></g>))}<Bird x={400} y={182} s={0.85} /></g>);
    case "distance":
      return (<g><Bird x={196} y={128} s={1.05} /><Bird x={604} y={128} s={1.05} flip /><path d="M262 108 Q400 36 538 108" fill="none" stroke={PINK} strokeWidth="5" strokeDasharray="2 13" strokeLinecap="round" /><Heart x={400} y={66} s={0.65} /></g>);
    default:
      return (<g><Envelope x={400} y={118} /></g>);
  }
}

export default function ContentArt({
  variant,
  alt,
  caption,
}: {
  variant: ArtVariant;
  /** Japanese alt text describing the illustration */
  alt: string;
  caption?: string;
}) {
  const scene = SCENES[variant];
  const gid = `art-${variant}`;
  return (
    <figure className="mx-auto w-full max-w-[880px]">
      <div
        role="img"
        aria-label={alt}
        className="aspect-[16/10] w-full overflow-hidden rounded-3xl shadow-lg sm:aspect-[21/9]"
      >
        <svg viewBox="0 0 800 224" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={scene.from} />
              <stop offset="100%" stopColor={scene.to} />
            </linearGradient>
          </defs>
          <rect width="800" height="224" fill={`url(#${gid})`} />
          <Stars />
          <Petals />
          <g transform={scene.flip ? "translate(800 0) scale(-1 1)" : undefined}>
            <Motif kind={scene.motif} />
          </g>
        </svg>
      </div>
      {caption ? (
        <figcaption className="mt-2 text-center text-sm opacity-75">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
