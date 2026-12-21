import type { TarotCard, TarotMotif } from "@/lib/tarot";

// Original card art for the love tarot (PHASE 2): simple geometric motifs
// in the site's wine/gold style, drawn for this site. No existing tarot
// deck design is copied. Decorative: the card name is always shown as text.

function Motif({ motif }: { motif: TarotMotif }) {
  const gold = "var(--gold, #c9a227)";
  const common = { fill: "none", stroke: gold, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (motif) {
    case "sun":
      return (<g {...common}><circle cx="60" cy="60" r="16" fill={gold} stroke="none" />{[0,45,90,135,180,225,270,315].map((a) => { const r = (a * Math.PI) / 180; return <line key={a} x1={60 + 24 * Math.cos(r)} y1={60 + 24 * Math.sin(r)} x2={60 + 36 * Math.cos(r)} y2={60 + 36 * Math.sin(r)} />; })}</g>);
    case "moon":
      return (<g {...common}><path d="M78 30a36 36 0 1 0 12 58A42 42 0 0 1 78 30Z" fill={gold} stroke="none" opacity="0.9" /><circle cx="88" cy="36" r="3" fill={gold} stroke="none" /></g>);
    case "star":
      return (<g {...common}><path d="M60 22l9 26 27 1-21 17 7 27-22-16-22 16 7-27-21-17 27-1Z" fill={gold} stroke="none" opacity="0.9" /></g>);
    case "heart":
      return (<g {...common}><path d="M60 94S30 72 30 50a16 16 0 0 1 30-7 16 16 0 0 1 30 7c0 22-30 44-30 44Z" fill={gold} stroke="none" opacity="0.9" /></g>);
    case "flower":
      return (<g {...common}>{[0,72,144,216,288].map((a) => { const r = (a * Math.PI) / 180; return <circle key={a} cx={60 + 20 * Math.cos(r)} cy={56 + 20 * Math.sin(r)} r="13" />; })}<circle cx="60" cy="56" r="8" fill={gold} stroke="none" /><path d="M60 84v22" /></g>);
    case "key":
      return (<g {...common}><circle cx="46" cy="46" r="16" /><path d="M58 58l30 30M76 76l12-4M84 84l10-3" /></g>);
    case "lantern":
      return (<g {...common}><path d="M48 26h24M60 26v8" /><rect x="42" y="34" width="36" height="48" rx="14" /><circle cx="60" cy="58" r="9" fill={gold} stroke="none" /><path d="M60 82v14" /></g>);
    case "wheel":
      return (<g {...common}><circle cx="60" cy="60" r="36" /><circle cx="60" cy="60" r="8" fill={gold} stroke="none" />{[0,60,120,180,240,300].map((a) => { const r = (a * Math.PI) / 180; return <line key={a} x1="60" y1="60" x2={60 + 36 * Math.cos(r)} y2={60 + 36 * Math.sin(r)} />; })}</g>);
    case "scale":
      return (<g {...common}><path d="M60 24v62M38 96h44M60 34H34M60 34h26" /><path d="M34 34l-12 26h24ZM86 34L74 60h24Z" /></g>);
    case "bird":
      return (<g {...common}><path d="M34 78c14-2 24-12 28-28l16-14-4 16c10 2 16 8 18 16-12-4-20 0-26 8-8 10-20 12-32 2Z" fill={gold} stroke="none" opacity="0.85" /><circle cx="74" cy="44" r="2.5" fill="#590d22" stroke="none" /></g>);
    case "wave":
      return (<g {...common}><path d="M22 52c12-14 24-14 38 0s26 14 38 0M22 76c12-14 24-14 38 0s26 14 38 0" /></g>);
    case "leaf":
      return (<g {...common}><path d="M88 32C58 34 38 52 34 88c36-4 52-24 54-56Z" /><path d="M40 82C52 64 68 50 84 40" /></g>);
    case "crown":
      return (<g {...common}><path d="M30 84l-4-38 24 18 10-30 10 30 24-18-4 38Z" /><path d="M30 96h60" /></g>);
    case "bell":
      return (<g {...common}><path d="M60 26a6 6 0 0 1 6 6c12 4 18 14 18 28l4 16H32l4-16c0-14 6-24 18-28a6 6 0 0 1 6-6Z" /><circle cx="60" cy="88" r="6" fill={gold} stroke="none" /></g>);
    case "ribbon":
      return (<g {...common}><path d="M60 58L32 38a10 10 0 0 0 0 20l28 8 28-8a10 10 0 0 0 0-20Z" /><path d="M54 70l-8 26M66 70l8 26" /></g>);
    case "gate":
      return (<g {...common}><path d="M30 100V44a30 22 0 0 1 60 0v56M22 100h76" /><circle cx="60" cy="66" r="7" fill={gold} stroke="none" /></g>);
    case "spark":
      return (<g {...common}><path d="M60 20l6 28 28 12-28 12-6 28-6-28-28-12 28-12Z" fill={gold} stroke="none" opacity="0.9" /></g>);
    case "cup":
      return (<g {...common}><path d="M38 34h44l-6 34a16 12 0 0 1-32 0Z" /><path d="M60 80v14M44 100h32" /></g>);
    case "path":
      return (<g {...common}><path d="M38 102c0-24 44-28 44-52" strokeDasharray="2 10" /><circle cx="82" cy="36" r="10" fill={gold} stroke="none" /></g>);
    case "egg":
      return (<g {...common}><ellipse cx="60" cy="62" rx="28" ry="38" /><path d="M40 58c8-8 14 4 22-2s12 4 18-2" /></g>);
    case "shell":
      return (<g {...common}><path d="M60 96L30 62a36 30 0 0 1 60 0Z" /><path d="M60 96V40M60 96L42 48M60 96l18-48" /></g>);
    case "feather":
      return (<g {...common}><path d="M86 28C58 34 40 58 36 92c34-6 52-30 50-64Z" /><path d="M40 88C52 66 68 50 82 38" /></g>);
  }
}

export default function TarotCardArt({ card, reversed = false }: { card: TarotCard; reversed?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 150"
      role="img"
      aria-label={`${card.name}のカード${reversed ? "（逆位置）" : ""}`}
      className={`h-auto w-full max-w-[180px] ${reversed ? "rotate-180" : ""}`}
    >
      <rect x="4" y="4" width="112" height="142" rx="12" fill="#590d22" />
      <rect x="12" y="12" width="96" height="126" rx="8" fill="none" stroke="var(--gold, #c9a227)" strokeWidth="2" />
      <g transform="translate(0 8)"><Motif motif={card.motif} /></g>
      <text x="60" y="132" textAnchor="middle" fontSize="13" fill="#f5e6c8" fontFamily="inherit">
        {card.numeral} {card.name}
      </text>
    </svg>
  );
}
