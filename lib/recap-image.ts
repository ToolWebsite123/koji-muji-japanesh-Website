// Monthly recap （今月のまとめ） built only from the on-device history
// (lib/history.ts, localStorage). Nothing is sent to the server and no
// nickname is ever drawn: the image shows counts, not personal data.
// The summary math is pure and unit-tested; the canvas part reuses the
// share-image helpers so the look matches the story/wallpaper images.

import type { HistoryEntry } from "./history";
import { KIKKYO_ACCENT, KIKKYO_LABEL, KIKKYO_ORDER, type Kikkyo } from "./kikkyo";
import { MARU, MINCHO, drawKotori, loadFonts, roundRect, text } from "./share-image";

export const RECAP_W = 1080;
export const RECAP_H = 1350; // 4:5, the tall portrait size feeds accept

export type MonthlyRecapSummary = {
  month: string; // "YYYY-MM"
  monthLabel: string; // "2026年12月"
  total: number; // entries in the month
  daysDrawn: number; // distinct days drawn
  taianDays: number; // distinct 大安 days drawn
  counts: Record<Kikkyo, number>;
  best: Kikkyo | null; // best level reached (null when no entries)
  mostCommon: Kikkyo | null; // ties go to the better level
  longestStreak: number; // consecutive days drawn, inside this month
  firstDay: string | null; // "YYYY-MM-DD"
  lastDay: string | null;
};

export function isMonthKey(v: unknown): v is string {
  return typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
}

export function monthLabel(month: string): string {
  if (!isMonthKey(month)) return month;
  return `${month.slice(0, 4)}年${Number(month.slice(5, 7))}月`;
}

// Months that actually have entries, newest first (for the month picker)
export function availableRecapMonths(entries: HistoryEntry[]): string[] {
  const months = new Set<string>();
  for (const e of entries) {
    const m = e.day.slice(0, 7);
    if (isMonthKey(m)) months.add(m);
  }
  return [...months].sort().reverse();
}

function dayNumber(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function summarizeMonthlyRecap(entries: HistoryEntry[], month: string): MonthlyRecapSummary {
  if (!isMonthKey(month)) throw new RangeError(`bad month key: ${month}`);
  const inMonth = entries.filter((e) => e.day.startsWith(`${month}-`));

  const counts = Object.fromEntries(KIKKYO_ORDER.map((k) => [k, 0])) as Record<Kikkyo, number>;
  for (const e of inMonth) counts[e.kikkyo] += 1;

  const days = [...new Set(inMonth.map((e) => e.day))].sort();
  const taianDays = new Set(inMonth.filter((e) => e.taian).map((e) => e.day)).size;

  let longestStreak = 0;
  let run = 0;
  let prev: number | null = null;
  for (const day of days) {
    const n = dayNumber(day);
    run = prev !== null && n === prev + 1 ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
    prev = n;
  }

  const best = KIKKYO_ORDER.find((k) => counts[k] > 0) ?? null;
  let mostCommon: Kikkyo | null = null;
  for (const k of KIKKYO_ORDER) {
    if (counts[k] > 0 && (mostCommon === null || counts[k] > counts[mostCommon])) mostCommon = k;
  }

  return {
    month,
    monthLabel: monthLabel(month),
    total: inMonth.length,
    daysDrawn: days.length,
    taianDays,
    counts,
    best,
    mostCommon,
    longestStreak,
    firstDay: days[0] ?? null,
    lastDay: days[days.length - 1] ?? null,
  };
}

// Wine night + cream letter paper, same family as the share images
const PAL = {
  skyTop: "#160B2A",
  skyMid: "#590D22",
  skyBottom: "#2A1019",
  paper: "#FFFAF3",
  ink: "#2B1630",
  wine: "#590D22",
  gold: "#C99545",
  goldSoft: "#E2B86B",
  muted: "#7A4B5C",
  soft: "#FDE6EC",
  line: "#F1D3DA",
};

export function drawMonthlyRecap(ctx: CanvasRenderingContext2D, s: MonthlyRecapSummary, host: string) {
  const cx = RECAP_W / 2;
  const sky = ctx.createLinearGradient(0, 0, 0, RECAP_H);
  sky.addColorStop(0, PAL.skyTop);
  sky.addColorStop(0.6, PAL.skyMid);
  sky.addColorStop(1, PAL.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, RECAP_W, RECAP_H);
  // Tiny stars (fixed pattern, same on every image)
  ctx.fillStyle = "rgba(255,240,200,0.75)";
  for (let i = 0; i < 60; i++) {
    ctx.beginPath();
    ctx.arc((i * 397) % RECAP_W, (i * 619) % RECAP_H, i % 3 === 0 ? 3 : 2, 0, Math.PI * 2);
    ctx.fill();
  }

  const cardX = 72;
  const cardY = 84;
  const cardW = RECAP_W - cardX * 2;
  const cardH = RECAP_H - cardY * 2;
  roundRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fillStyle = PAL.paper;
  ctx.fill();
  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.clip();
  ctx.fillStyle = PAL.goldSoft;
  ctx.fillRect(cardX, cardY, cardW, 18);
  ctx.restore();

  ctx.textAlign = "center";
  text(ctx, "恋ことみくじ", cx, cardY + 108, `800 46px ${MINCHO}`, PAL.wine);
  text(ctx, `${s.monthLabel}のまとめ`, cx, cardY + 196, `800 76px ${MINCHO}`, PAL.ink);

  if (s.total === 0) {
    text(ctx, "この月の記録はまだありません", cx, cardY + 420, `700 44px ${MARU}`, PAL.muted);
    text(ctx, "おみくじを引くと、ここにまとめが出ます", cx, cardY + 492, `700 36px ${MARU}`, PAL.muted);
  } else {
    // Three headline numbers
    const stats: [string, string][] = [
      ["引いた日数", `${s.daysDrawn}日`],
      ["大安の日", `${s.taianDays}日`],
      ["連続記録", `${s.longestStreak}日`],
    ];
    const boxW = (cardW - 120 - 40) / 3;
    stats.forEach(([label, value], i) => {
      const x = cardX + 60 + i * (boxW + 20);
      roundRect(ctx, x, cardY + 256, boxW, 168, 28);
      ctx.fillStyle = PAL.soft;
      ctx.fill();
      text(ctx, label, x + boxW / 2, cardY + 316, `700 34px ${MARU}`, PAL.muted);
      text(ctx, value, x + boxW / 2, cardY + 392, `800 62px ${MINCHO}`, PAL.wine);
    });

    const bestLabel = s.best ? KIKKYO_LABEL[s.best] : "—";
    const commonLabel = s.mostCommon ? KIKKYO_LABEL[s.mostCommon] : "—";
    text(
      ctx,
      `いちばん良い結果　${bestLabel}　｜　いちばん多かった結果　${commonLabel}`,
      cx,
      cardY + 500,
      `700 38px ${MARU}`,
      PAL.ink,
    );

    // Level distribution bars, best first (same order as everywhere else)
    const max = Math.max(1, ...KIKKYO_ORDER.map((k) => s.counts[k]));
    const barX = cardX + 210;
    const barW = cardW - 210 - 170;
    KIKKYO_ORDER.forEach((k, i) => {
      const y = cardY + 566 + i * 66;
      ctx.textAlign = "right";
      text(ctx, KIKKYO_LABEL[k], barX - 24, y + 30, `800 36px ${MINCHO}`, PAL.ink);
      ctx.textAlign = "left";
      roundRect(ctx, barX, y, barW, 38, 19);
      ctx.fillStyle = PAL.line;
      ctx.fill();
      if (s.counts[k] > 0) {
        roundRect(ctx, barX, y, Math.max(38, (barW * s.counts[k]) / max), 38, 19);
        ctx.fillStyle = KIKKYO_ACCENT[k];
        ctx.fill();
      }
      text(ctx, `${s.counts[k]}回`, barX + barW + 24, y + 30, `700 34px ${MARU}`, PAL.muted);
      ctx.textAlign = "center";
    });
  }

  drawKotori(ctx, cx - 190, cardY + cardH - 190, 120);
  text(ctx, "ことりより", cx + 40, cardY + cardH - 118, `700 38px ${MINCHO}`, PAL.muted);
  text(ctx, "#恋ことみくじ", cx, RECAP_H - 34, `700 34px ${MARU}`, "#F9C9D6");
  if (host) {
    ctx.textAlign = "right";
    text(ctx, host, RECAP_W - 48, RECAP_H - 34, `700 28px ${MARU}`, "#DFB5C5");
    ctx.textAlign = "center";
  }
}

export async function makeMonthlyRecapImage(
  entries: HistoryEntry[],
  opts: { month: string; host?: string },
): Promise<Blob> {
  const summary = summarizeMonthlyRecap(entries, opts.month);
  await loadFonts(
    `恋ことみくじ${summary.monthLabel}のまとめ引いた日数大安連続記録いちばん良い結果多かった回ことりよりまだありませんおみくじを引くとここに出ます` +
      KIKKYO_ORDER.map((k) => KIKKYO_LABEL[k]).join(""),
  );
  const canvas = document.createElement("canvas");
  canvas.width = RECAP_W;
  canvas.height = RECAP_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  drawMonthlyRecap(ctx, summary, opts.host ?? "");
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"),
  );
}
