import Kotori from "@/components/Kotori";
import KikkyoIcon from "@/components/KikkyoIcon";
import WaxSeal from "@/components/WaxSeal";
import { KIKKYO_ACCENT, KIKKYO_BADGE, KIKKYO_LABEL, type Kikkyo } from "@/lib/kikkyo";

// Timing of the ink-writing (only right after the draw, ?letter=1)
export const INK_START_MS = 550;
const INK_TOTAL_MAX_MS = 2600;

export function inkTiming(lines: string[]) {
  const total = lines.reduce((n, l) => n + [...l].length, 0);
  const step = Math.max(18, Math.min(55, Math.floor(INK_TOTAL_MAX_MS / Math.max(total, 1))));
  return { step, end: INK_START_MS + total * step + 450 };
}

type Props = {
  kikkyo: Kikkyo;
  lines: string[];
  to: React.ReactNode; // name, or the blurred placeholder
  date: React.ReactNode;
  taian: boolean;
  status: React.ReactNode | null;
  write: boolean; // play the ink-writing
  skip?: React.ReactNode; // スキップ button while writing
};

// The result as a 恋文: paper, our seal, "To: name", the fortune written in ink, signed by ことり
export default function LetterCard({ kikkyo, lines, to, date, taian, status, write, skip }: Props) {
  const { step } = inkTiming(lines);
  const gold = kikkyo === "daidaikichi";
  let i = 0;
  return (
    <article
      aria-labelledby="letter-to"
      className={`letter-paper ${gold ? "letter-paper-gold" : ""} ${write ? "letter-unfold" : ""} relative flex flex-col gap-5 overflow-hidden rounded-card-lg border border-line px-6 pt-7 pb-6 shadow-md`}
      style={{ borderTop: `6px solid ${KIKKYO_ACCENT[kikkyo]}` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="flex items-center gap-2 text-sm text-muted-2">
            <span>{date}</span>
            {taian && <span className="rounded-full bg-soft px-2 text-xs font-bold text-primary-text">大安</span>}
          </p>
          <h1 id="letter-to" className="font-display text-xl font-bold">
            <span className="mr-1 text-base text-muted-2">To.</span>
            {to}
          </h1>
          {status && (
            <p className="w-fit rounded-full border border-line bg-surface px-3 py-0.5 text-sm text-muted-2">{status}</p>
          )}
        </div>
        <WaxSeal className="h-12 w-12 shrink-0 -rotate-12" />
      </div>

      <p
        id="kikkyo"
        className={`flex w-fit items-center gap-2 self-center rounded-full px-6 py-1.5 font-display text-3xl font-extrabold tracking-widest ${KIKKYO_BADGE[kikkyo]}`}
      >
        <span className="rounded-full bg-white/85 p-1">
          <KikkyoIcon kikkyo={kikkyo} className="h-5 w-5" />
        </span>
        {KIKKYO_LABEL[kikkyo]}
      </p>

      <div className="text-center font-display text-2xl leading-[2.35rem] font-semibold">
        {lines.map((line, n) =>
          write ? (
            <p key={n}>
              <span aria-hidden="true">
                {[...line].map((ch, k) => (
                  <span key={k} className="ink-char" style={{ "--i": i++, animationDelay: `${INK_START_MS + (i - 1) * step}ms` } as React.CSSProperties}>
                    {ch}
                  </span>
                ))}
              </span>
              <span className="sr-only">{line}</span>
            </p>
          ) : (
            <p key={n}>{line}</p>
          ),
        )}
      </div>

      {gold && <HeartOfWords lines={lines} animate={write} />}

      <div className="flex min-h-11 items-center justify-between gap-2">
        <div>{skip}</div>
        <p className={`flex items-center gap-1 font-display text-sm text-muted-2 ${write ? "ink-later" : ""}`}>
          ことりより
          <Kotori mood="happy" carry="none" className="h-9 w-11" />
        </p>
      </div>
    </article>
  );
}

// 大大吉: characters of the letter float up and gather into a heart
function HeartOfWords({ lines, animate }: { lines: string[]; animate: boolean }) {
  const chars = [...lines.join("")].filter((c) => !/[、。！？!?\s「」…・ー]/.test(c));
  const N = 22;
  const points = Array.from({ length: N }, (_, k) => {
    const t = (k / N) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return { x: 110 + x * 6, y: 80 + y * 5.6, ch: chars[k % Math.max(chars.length, 1)] ?? "恋" };
  });
  return (
    <div aria-hidden="true" className="relative mx-auto h-[180px] w-[220px]">
      {points.map((p, k) => (
        <span
          key={k}
          className={`absolute -translate-x-1/2 -translate-y-1/2 font-display text-sm font-bold text-[var(--gold-ink)] ${animate ? "heart-word" : ""}`}
          style={
            {
              left: p.x,
              top: p.y,
              "--i": k,
              "--fx": `${((k * 37) % 90) - 45}px`,
              "--fy": `${140 - p.y + ((k * 13) % 40)}px`,
            } as React.CSSProperties
          }
        >
          {p.ch}
        </span>
      ))}
      <span className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 font-display text-4xl font-extrabold text-[var(--gold-ink)]">
        恋
      </span>
    </div>
  );
}
