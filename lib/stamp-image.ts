// Stamp-style share image (Phase B): a free, original 切手風 square PNG
// drawn in the browser with <canvas>, like lib/share-image.ts (which this
// file only imports helpers from — it is not modified). Six original
// phrases to choose from; no name is ever drawn, so it is safe to share
// as-is. The area outside the perforated edge stays transparent.

import { KIKKYO_ACCENT, KIKKYO_LABEL, type Kikkyo } from "./kikkyo";
import { C, MARU, MINCHO, drawKotori, loadFonts, roundRect, text, wrap } from "./share-image";

export const STAMP_PHRASES = [
  { id: "arigatou", text: "ありがとう", sub: "今日もいい日になりますように" },
  { id: "daijoubu", text: "だいじょうぶ", sub: "ゆっくりでいいよ" },
  { id: "otsukaresama", text: "おつかれさま", sub: "よくがんばったね" },
  { id: "kirakira", text: "きらきら", sub: "小さな幸せ、みつけた" },
  { id: "kotori-bin", text: "ことり便り", sub: "恋ことみくじから" },
  { id: "mata-ashita", text: "また明日", sub: "いい夢が見られますように" },
] as const;
export type StampPhraseId = (typeof STAMP_PHRASES)[number]["id"];
export type StampPhrase = (typeof STAMP_PHRASES)[number];

export function isStampPhraseId(v: unknown): v is StampPhraseId {
  return STAMP_PHRASES.some((p) => p.id === v);
}

export function getStampPhrase(id: StampPhraseId): StampPhrase {
  const found = STAMP_PHRASES.find((p) => p.id === id);
  if (!found) throw new Error(`unknown stamp phrase ${id}`);
  return found;
}

export type StampImageData = {
  phraseId: StampPhraseId;
  kikkyo?: Kikkyo | null; // optional fortune level shown as a small pill
  dateLabel?: string | null; // e.g. "1月1日（金）"; omit to hide the date
  host?: string | null; // e.g. "koikoto.example"; omit to hide it
};

export const STAMP_SIZE = 1080;

export function stampFileName(phraseId: StampPhraseId): string {
  return `koikoto-stamp-${phraseId}.png`;
}

// Perforated stamp edge: paper rect with round holes punched along the
// border, so the PNG reads as a stamp on any background.
function drawStampPaper(ctx: CanvasRenderingContext2D, size: number) {
  const m = 56; // transparent margin around the stamp
  const w = size - m * 2;
  ctx.fillStyle = "#FFFAF3";
  ctx.fillRect(m, m, w, w);
  ctx.globalCompositeOperation = "destination-out";
  const hole = 17;
  const step = 54;
  for (let p = m; p <= m + w; p += step) {
    for (const [x, y] of [
      [p, m],
      [p, m + w],
      [m, p],
      [m + w, p],
    ] as const) {
      ctx.beginPath();
      ctx.arc(x, y, hole, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = "source-over";
  return { m, w };
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 64, s / 64);
  ctx.fillStyle = color;
  ctx.fill(
    new Path2D(
      "M32 54 C14 40 8 30 8 21 C8 13 14 8 20 8 C25 8 30 11 32 16 C34 11 39 8 44 8 C50 8 56 13 56 21 C56 30 50 40 32 54 Z",
    ),
  );
  ctx.restore();
}

export function drawStamp(ctx: CanvasRenderingContext2D, d: StampImageData) {
  const size = STAMP_SIZE;
  const cx = size / 2;
  const phrase = getStampPhrase(d.phraseId);
  const accent = d.kikkyo ? KIKKYO_ACCENT[d.kikkyo] : C.primary;

  ctx.clearRect(0, 0, size, size);
  const { m, w } = drawStampPaper(ctx, size);

  // Inner picture area: soft wine-tinted panel with a dashed frame,
  // like the printed part of a stamp.
  const ix = m + 64;
  const iw = w - 128;
  const ph = iw - 84; // picture height; the strip below holds date/brand/host
  const panel = ctx.createLinearGradient(0, ix, 0, ix + iw);
  panel.addColorStop(0, "#FFF3E8");
  panel.addColorStop(1, C.soft);
  roundRect(ctx, ix, ix, iw, ph, 28);
  ctx.fillStyle = panel;
  ctx.fill();
  ctx.save();
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 4;
  ctx.strokeStyle = accent;
  roundRect(ctx, ix + 22, ix + 22, iw - 44, ph - 44, 20);
  ctx.stroke();
  ctx.restore();

  // Corner hearts (fixed pattern, same on every stamp)
  drawHeart(ctx, ix + 56, ix + 52, 54, "rgba(214,48,90,0.35)");
  drawHeart(ctx, ix + iw - 110, ix + 52, 54, "rgba(226,184,107,0.55)");
  drawHeart(ctx, ix + 56, ix + ph - 112, 54, "rgba(226,184,107,0.55)");
  drawHeart(ctx, ix + iw - 110, ix + ph - 112, 54, "rgba(214,48,90,0.35)");

  ctx.textAlign = "center";

  // Fortune level pill (only when the caller passes one)
  let y = ix + 320; // phrase baseline (no pill)
  if (d.kikkyo) {
    const label = KIKKYO_LABEL[d.kikkyo];
    ctx.font = `800 52px ${MINCHO}`;
    const pw = ctx.measureText(label).width + 84;
    roundRect(ctx, cx - pw / 2, ix + 104, pw, 84, 42);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.textBaseline = "middle";
    text(ctx, label, cx, ix + 104 + 44, `800 52px ${MINCHO}`, "#FFFFFF");
    ctx.textBaseline = "alphabetic";
    y = ix + 360; // phrase baseline (below the pill)
  }

  // The phrase, as large as fits on one line
  let fontSize = 140;
  ctx.font = `800 ${fontSize}px ${MINCHO}`;
  let lines = wrap(ctx, phrase.text, iw - 170);
  while (lines.length > 1 && fontSize > 72) {
    fontSize -= 8;
    ctx.font = `800 ${fontSize}px ${MINCHO}`;
    lines = wrap(ctx, phrase.text, iw - 170);
  }
  for (const line of lines) {
    text(ctx, line, cx, y, `800 ${fontSize}px ${MINCHO}`, C.ink);
    y += fontSize * 1.15;
  }

  // Small dots divider, then the sub-line (one line at this size)
  ctx.fillStyle = accent;
  for (const dx of [-36, 0, 36]) {
    ctx.beginPath();
    ctx.arc(cx + dx, y - 18, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  y += 58;
  ctx.font = `700 40px ${MARU}`;
  for (const line of wrap(ctx, phrase.sub, iw - 150)) {
    text(ctx, line, cx, y, `700 40px ${MARU}`, C.muted2);
    y += 56;
  }

  // ことり with the letter, bottom center of the picture area
  drawKotori(ctx, cx - 75, ix + ph - 156, 150);

  // Stamp margin text: date top-left style (bottom here, under the picture),
  // brand and host — no nickname ever.
  const footY = ix + ph + 58;
  if (d.dateLabel) {
    ctx.textAlign = "left";
    text(ctx, d.dateLabel, ix + 6, footY, `700 38px ${MARU}`, C.muted2);
  }
  ctx.textAlign = "right";
  text(ctx, "恋ことみくじ", ix + iw - 6, footY, `800 44px ${MINCHO}`, C.primaryDark);
  if (d.host) {
    ctx.textAlign = "center";
    text(ctx, d.host, cx, footY + 54, `700 32px ${MARU}`, C.muted2);
  }
  ctx.textAlign = "left";
}

export async function makeStampImage(d: StampImageData): Promise<Blob> {
  const phrase = getStampPhrase(d.phraseId);
  const all =
    phrase.text +
    phrase.sub +
    (d.dateLabel ?? "") +
    (d.host ?? "") +
    "恋ことみくじ" +
    (d.kikkyo ? KIKKYO_LABEL[d.kikkyo] : "");
  await loadFonts(all);

  const canvas = document.createElement("canvas");
  canvas.width = STAMP_SIZE;
  canvas.height = STAMP_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  drawStamp(ctx, d);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"),
  );
}
