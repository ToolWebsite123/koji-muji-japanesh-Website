// 1080×1920 share image for ふたり相性みくじ, drawn in the browser (no server cost).
// Names appear only if the user chooses to show them.

import { AISHO_RANK_LABEL, type AishoResult } from "./aisho";
import { C, H, loadFonts, MARU, MINCHO, roundRect, text, W, wrap } from "./share-image";

export type AishoImageData = { result: AishoResult; names: [string, string] | null; dateLabel: string; host: string };

// Two lines of very different length look odd ("…ふた" / "り"): split evenly instead
function balanced(lines: string[]): string[] {
  if (lines.length !== 2 || [...lines[1]].length * 3 > [...lines[0]].length) return lines;
  const chars = [...lines.join("")];
  const half = Math.ceil(chars.length / 2);
  return [chars.slice(0, half).join(""), chars.slice(half).join("")];
}

export async function makeAishoImage(d: AishoImageData): Promise<Blob> {
  const r = d.result;
  const pairLabel = d.names ? `${d.names[0]} と ${d.names[1]}` : "ふたり";
  await loadFonts(r.lines.join("") + r.title + r.next + pairLabel + d.dateLabel + "恋ことみくじふたり相性みくじ次の一歩今日の" + AISHO_RANK_LABEL[r.rank]);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  const cx = W / 2;
  const cardX = 72;
  const cardW = W - cardX * 2;
  const inner = cardW - 140;
  ctx.textAlign = "center";

  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  // Measure first so the card fits its content
  ctx.font = `800 54px ${MINCHO}`;
  const pairLines = balanced(wrap(ctx, pairLabel, inner));
  ctx.font = `700 44px ${MARU}`;
  const titleLines = balanced(wrap(ctx, r.title, inner));
  ctx.font = `700 40px ${MARU}`;
  const nextLines = balanced(wrap(ctx, r.next, inner - 80));

  const pairTop = 220;
  const pillTop = pairTop + pairLines.length * 74 + 30;
  const pillH = 170;
  const titleTop = pillTop + pillH + 90;
  const firstLine = titleTop + titleLines.length * 60 + 110;
  const lineStep = 104;
  const boxTop = firstLine + 2 * lineStep + 80;
  const boxH = 100 + nextLines.length * 56 + 70;
  const brandY = boxTop + boxH + 110;
  const cardH = brandY + 60;
  const offset = Math.max(80, Math.round((H - (cardH + 140)) / 2));
  ctx.translate(0, offset);

  roundRect(ctx, cardX, 0, cardW, cardH, 48);
  ctx.fillStyle = C.surface;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = C.line;
  ctx.stroke();
  ctx.save();
  roundRect(ctx, cardX, 0, cardW, cardH, 48);
  ctx.clip();
  ctx.fillStyle = C.primary;
  ctx.fillRect(cardX, 0, cardW, 16);
  ctx.restore();

  text(ctx, `ふたり相性みくじ｜${d.dateLabel}`, cx, 120, `700 38px ${MARU}`, C.muted2);
  pairLines.forEach((l, i) => text(ctx, l, cx, pairTop + 54 + i * 74, `800 54px ${MINCHO}`, C.ink));

  // Rank pill
  const label = AISHO_RANK_LABEL[r.rank];
  ctx.font = `800 96px ${MINCHO}`;
  const pw = ctx.measureText(label).width + 140;
  roundRect(ctx, cx - pw / 2, pillTop, pw, pillH, pillH / 2);
  ctx.fillStyle = r.rank === "daikichi" ? C.gold : C.primary;
  ctx.fill();
  ctx.textBaseline = "middle";
  text(ctx, label, cx, pillTop + pillH / 2 + 4, `800 96px ${MINCHO}`, r.rank === "daikichi" ? C.ink : "#FFFFFF");
  ctx.textBaseline = "alphabetic";

  titleLines.forEach((l, i) => text(ctx, l, cx, titleTop + 44 + i * 60, `700 44px ${MARU}`, C.primaryDark));
  r.lines.forEach((l, i) => text(ctx, l, cx, firstLine + i * lineStep, `800 64px ${MINCHO}`, C.ink));

  roundRect(ctx, cardX + 60, boxTop, cardW - 120, boxH, 32);
  ctx.fillStyle = C.soft;
  ctx.fill();
  text(ctx, "次の一歩", cx, boxTop + 76, `800 40px ${MARU}`, C.primaryDark);
  nextLines.forEach((l, i) => text(ctx, l, cx, boxTop + 150 + i * 56, `700 40px ${MARU}`, C.ink));

  text(ctx, "恋ことみくじ", cx, brandY, `800 48px ${MINCHO}`, C.primaryDark);
  text(ctx, d.host, cx, cardH + 90, `700 34px ${MARU}`, C.muted2);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"));
}
