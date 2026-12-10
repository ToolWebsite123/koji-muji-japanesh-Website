// Draws the 1080×1920 (9:16) share images in the browser with <canvas> (PRD F6).
// Runs on the user's phone, so it costs the server nothing.
//   "story":     for Instagram Stories etc. Brand, date, name (unless blur mode), result.
//   "wallpaper": for the lock screen. Top part left empty for the clock. Never shows the name.

import type { Kikkyo } from "./kikkyo";
import { KIKKYO_LABEL } from "./kikkyo";

export type ShareImageKind = "story" | "wallpaper";

export type ShareImageData = {
  kikkyo: Kikkyo;
  lines: string[];
  dateLabel: string; // "12月7日（月）"
  name: string | null; // null = blur mode
  actionTip: string;
  luckyColor: string;
  luckyTime: string;
  host: string; // "koikoto.example"
};

export const W = 1080;
export const H = 1920;

// PRD Section 11 tokens
export const C = {
  bg: "#FFF8F5",
  ink: "#2B1630",
  primary: "#D6305A",
  primaryDark: "#A91F44",
  soft: "#FDE6EC",
  gold: "#E2B86B",
  muted2: "#7A4B5C",
  line: "#F1D3DA",
  surface: "#FFFFFF",
};

export const MINCHO = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif';
export const MARU = '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif';

const PILL: Record<Kikkyo, { bg: string; fg: string }> = {
  daidaikichi: { bg: C.gold, fg: C.ink },
  daikichi: { bg: C.primary, fg: "#FFFFFF" },
  chukichi: { bg: "#A91F44", fg: "#FFFFFF" },
  shokichi: { bg: "#F7BCCB", fg: C.ink },
  kichi: { bg: "#CFE3C8", fg: C.ink },
  suekichi: { bg: "#D9CFE6", fg: C.ink },
  daikyo: { bg: C.ink, fg: "#FFFFFF" },
};

// Make sure the web fonts are ready before drawing (else the canvas uses a fallback).
// Gives up after 3 s on slow networks: a system font is better than no image.
export async function loadFonts(text: string) {
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load(`800 100px "Shippori Mincho"`, text),
        document.fonts.load(`600 100px "Shippori Mincho"`, text),
        document.fonts.load(`700 100px "Zen Maru Gothic"`, text),
      ]),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);
  } catch {
    // fall back to system fonts
  }
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, font: string, color: string) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

// Japanese has no spaces: wrap by character, keeping 、。 off the start of a line
export function wrap(ctx: CanvasRenderingContext2D, s: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const ch of s) {
    if (ctx.measureText(cur + ch).width > maxWidth && cur && !"、。」）".includes(ch)) {
      lines.push(cur);
      cur = ch;
    } else {
      cur += ch;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function pill(ctx: CanvasRenderingContext2D, kikkyo: Kikkyo, cx: number, top: number, size: number) {
  const label = KIKKYO_LABEL[kikkyo];
  ctx.font = `800 ${size}px ${MINCHO}`;
  const w = ctx.measureText(label).width + size * 1.4;
  const h = size * 1.6;
  roundRect(ctx, cx - w / 2, top, w, h, h / 2);
  ctx.fillStyle = PILL[kikkyo].bg;
  ctx.fill();
  ctx.textBaseline = "middle";
  text(ctx, label, cx, top + h / 2 + size * 0.04, `800 ${size}px ${MINCHO}`, PILL[kikkyo].fg);
  ctx.textBaseline = "alphabetic";
  return top + h;
}

function drawStory(ctx: CanvasRenderingContext2D, d: ShareImageData) {
  const cx = W / 2;
  const cardX = 72;
  const cardY = 0; // card is moved down to the vertical center below
  const cardW = W - cardX * 2;
  const inner = cardW - 120;

  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  // 1) Measure the content first, so the card grows to fit it
  ctx.font = `800 58px ${MINCHO}`;
  const nameLines = d.name ? wrap(ctx, `${d.name}へ`, inner) : [];
  ctx.font = `700 40px ${MARU}`;
  const tipLines = wrap(ctx, d.actionTip, inner - 80);

  const nameTop = cardY + 210;
  const pillTop = nameTop + nameLines.length * 80 + (nameLines.length ? 20 : 0);
  const pillH = 110 * 1.6;
  const firstLine = pillTop + pillH + 130;
  const lineStep = 118;
  const boxTop = firstLine + (d.lines.length - 1) * lineStep + 80;
  const boxH = 110 + tipLines.length * 58 + 80;
  const brandY = boxTop + boxH + 110;
  const cardH = brandY + 60 - cardY;

  // Center card + hashtag lines (≈170px under the card) on the 1920px canvas
  const offset = Math.max(90, Math.round((H - (cardH + 170)) / 2));
  ctx.translate(0, offset);

  // 2) Card
  roundRect(ctx, cardX, cardY, cardW, cardH, 48);
  ctx.fillStyle = C.surface;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = C.line;
  ctx.stroke();
  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, cardH, 48);
  ctx.clip();
  ctx.fillStyle = C.primary;
  ctx.fillRect(cardX, cardY, cardW, 18);
  ctx.restore();

  // 3) Content
  ctx.textAlign = "center";
  text(ctx, `${d.dateLabel}の恋みくじ`, cx, cardY + 130, `700 40px ${MARU}`, C.muted2);
  nameLines.forEach((l, i) => text(ctx, l, cx, nameTop + 40 + i * 80, `800 58px ${MINCHO}`, C.ink));
  pill(ctx, d.kikkyo, cx, pillTop, 110);
  d.lines.forEach((line, i) => text(ctx, line, cx, firstLine + i * lineStep, `600 76px ${MINCHO}`, C.ink));

  roundRect(ctx, cardX + 60, boxTop, inner, boxH, 32);
  ctx.fillStyle = C.soft;
  ctx.fill();
  text(ctx, "今日のラッキーアクション", cx, boxTop + 70, `700 34px ${MARU}`, C.primaryDark);
  tipLines.forEach((l, i) => text(ctx, l, cx, boxTop + 136 + i * 58, `700 40px ${MARU}`, C.ink));
  text(
    ctx,
    `ラッキーカラー ${d.luckyColor}　｜　ラッキータイム ${d.luckyTime}`,
    cx,
    boxTop + boxH - 36,
    `700 30px ${MARU}`,
    C.muted2,
  );

  text(ctx, "恋ことみくじ", cx, brandY, `800 64px ${MINCHO}`, C.primary);

  // 4) Below the card
  const footY = Math.min(cardY + cardH + 90, H - offset - 80);
  text(ctx, "#恋ことみくじ", cx, footY, `700 44px ${MARU}`, C.primaryDark);
  if (footY + 56 < H - offset - 20) text(ctx, d.host, cx, footY + 56, `700 32px ${MARU}`, C.muted2);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function drawWallpaper(ctx: CanvasRenderingContext2D, d: ShareImageData) {
  const cx = W / 2;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.soft);
  g.addColorStop(0.55, C.bg);
  g.addColorStop(1, C.soft);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Thin frame
  ctx.lineWidth = 3;
  ctx.strokeStyle = C.line;
  roundRect(ctx, 48, 48, W - 96, H - 96, 56);
  ctx.stroke();

  ctx.textAlign = "center";
  // Top ~38% stays empty for the lock-screen clock
  let y = pill(ctx, d.kikkyo, cx, 760, 96) + 170;
  for (const line of d.lines) {
    text(ctx, line, cx, y, `600 80px ${MINCHO}`, C.ink);
    y += 140;
  }

  // Small dots as a divider
  ctx.fillStyle = C.primary;
  for (const dx of [-36, 0, 36]) {
    ctx.beginPath();
    ctx.arc(cx + dx, y + 10, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  text(ctx, `ラッキーカラー　${d.luckyColor}`, cx, y + 110, `700 40px ${MARU}`, C.muted2);
  // Bottom brand, above the phone's home bar
  text(ctx, "恋ことみくじ", cx, H - 200, `800 48px ${MINCHO}`, C.primaryDark);
}

export async function makeShareImage(kind: ShareImageKind, d: ShareImageData): Promise<Blob> {
  const all = d.lines.join("") + (d.name ?? "") + d.actionTip + d.luckyColor + d.luckyTime + d.dateLabel +
    "恋ことみくじ#今日のラッキーアクションカラータイム｜へ" + KIKKYO_LABEL[d.kikkyo];
  await loadFonts(all);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  if (kind === "story") drawStory(ctx, d);
  else drawWallpaper(ctx, d);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"),
  );
}
