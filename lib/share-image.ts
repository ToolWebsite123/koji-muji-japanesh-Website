// Draws the 1080×1920 (9:16) share images in the browser with <canvas> (PRD F6).
// Runs on the user's phone, so it costs the server nothing.
//   "story":     for Instagram Stories etc. A 恋文 "To. name" (あなた in blur mode) with the result.
//   "wallpaper": for the lock screen. Top part left empty for the clock. Never shows the name.

import type { Kikkyo } from "./kikkyo";
import { KIKKYO_ACCENT, KIKKYO_LABEL } from "./kikkyo";

export type ShareImageKind = "story" | "wallpaper";

export type ShareImageData = {
  kikkyo: Kikkyo;
  lines: string[];
  dateLabel: string; // "12月7日（月）"
  name: string | null; // null = blur mode
  hideName?: boolean; // privacy option: show あなた instead of the nickname
  showDate?: boolean; // privacy option: false = no date on the letter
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

// Our wax seal and ことり, drawn from the same SVG paths as the site (components/WaxSeal, Kotori)
function drawSeal(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 64, size / 64);
  ctx.fillStyle = "#B8234A";
  ctx.fill(new Path2D("M32 3 C38 4 41 2 46 6 C51 9 55 9 58 15 C61 20 60 25 62 31 C63 37 60 41 58 46 C55 52 51 54 46 58 C41 61 37 60 32 62 C26 62 22 61 17 58 C12 55 9 52 6 46 C3 40 3 36 2 31 C2 25 4 21 7 16 C10 10 13 8 18 5 C23 2 27 3 32 3 Z"));
  ctx.beginPath();
  ctx.arc(32, 32, 18, 0, Math.PI * 2);
  ctx.fillStyle = "#C92D55";
  ctx.fill();
  ctx.fillStyle = C.gold;
  ctx.fill(new Path2D("M32 44 C24 38 21 34 21 30 C21 26.5 23.7 24 27 24 C29.3 24 31 25.3 32 27 C33 25.3 34.7 24 37 24 C40.3 24 43 26.5 43 30 C43 34 40 38 32 44 Z"));
  ctx.restore();
}

export function drawKotori(ctx: CanvasRenderingContext2D, x: number, y: number, width: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width / 120, width / 120);
  const fill = (d: string, color: string) => {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
  };
  const ellipse = (cx: number, cy: number, rx: number, ry: number, color: string) => {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };
  fill("M26 60 L6 48 L12 62 L4 72 L28 68 Z", "#E98AA6");
  ctx.strokeStyle = "#C99545";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.stroke(new Path2D("M54 88 L51 96 M64 88 L64 96"));
  ellipse(58, 58, 36, 32, "#F9C9D6");
  ellipse(66, 68, 22, 18, "#FFF4EE");
  fill("M53 28 C49 18 55 14 58 22 C60 13 69 15 63 28 Z", C.gold);
  fill("M38 56 C42 43 62 43 67 57 C63 70 48 74 37 68 Z", "#F2A3BA");
  ellipse(81, 61, 5, 3.2, "rgba(247,139,168,0.6)");
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.8;
  ctx.stroke(new Path2D("M71 51 Q76 44.5 81 51"));
  fill("M90 52 L101 56.5 L90 61 Z", C.gold);
  ctx.restore();
}

// Story image = a 恋文 addressed to the user, on a soft night sky
function drawStory(ctx: CanvasRenderingContext2D, d: ShareImageData) {
  const cx = W / 2;
  const cardX = 72;
  const cardY = 0; // card is moved down to the vertical center below
  const cardW = W - cardX * 2;
  const inner = cardW - 120;
  const gold = d.kikkyo === "daidaikichi";

  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#160B2A");
  sky.addColorStop(0.7, "#2a1019");
  sky.addColorStop(1, "#3d1620");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Tiny stars (fixed pattern, same on every image)
  ctx.fillStyle = "rgba(255,240,200,0.75)";
  for (let i = 0; i < 70; i++) {
    const sx = (i * 397) % W;
    const sy = (i * 619) % H;
    ctx.beginPath();
    ctx.arc(sx, sy, i % 3 === 0 ? 3 : 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 1) Measure the content first, so the letter grows to fit it
  ctx.font = `800 58px ${MINCHO}`;
  const nameLines = wrap(ctx, d.hideName ? "あなた" : (d.name ?? "あなた"), inner - 260);
  ctx.font = `700 40px ${MARU}`;
  const tipLines = wrap(ctx, d.actionTip, inner - 80);

  const nameTop = cardY + 200;
  const pillTop = nameTop + nameLines.length * 80 + 50;
  const pillH = 110 * 1.6;
  const firstLine = pillTop + pillH + 130;
  const lineStep = 118;
  const signY = firstLine + (d.lines.length - 1) * lineStep + 110;
  const boxTop = signY + 70;
  const boxH = 110 + tipLines.length * 58 + 80;
  const brandY = boxTop + boxH + 110;
  const cardH = brandY + 60 - cardY;

  // Center letter + hashtag lines (≈170px under the letter) on the 1920px canvas
  const offset = Math.max(90, Math.round((H - (cardH + 170)) / 2));
  ctx.translate(0, offset);

  // 2) Letter paper with ruled lines and the level's color band
  roundRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fillStyle = gold ? "#FFF6E2" : "#FFFAF3";
  ctx.fill();
  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.clip();
  ctx.strokeStyle = "rgba(214,48,90,0.13)";
  ctx.lineWidth = 2;
  for (let y = cardY + 120; y < cardY + cardH - 30; y += 76) {
    ctx.beginPath();
    ctx.moveTo(cardX + 40, y);
    ctx.lineTo(cardX + cardW - 40, y);
    ctx.stroke();
  }
  ctx.fillStyle = KIKKYO_ACCENT[d.kikkyo];
  ctx.fillRect(cardX, cardY, cardW, 20);
  ctx.restore();
  drawSeal(ctx, cardX + cardW - 190, cardY + 60, 130);

  // 3) Content: date, To. name, level, the words, signature, lucky box
  ctx.textAlign = "left";
  text(ctx, d.showDate === false ? "今日の恋文" : `${d.dateLabel}の恋文`, cardX + 64, cardY + 120, `700 38px ${MARU}`, C.muted2);
  text(ctx, "To.", cardX + 64, nameTop + 40, `700 44px ${MINCHO}`, C.muted2);
  nameLines.forEach((l, i) => text(ctx, l, cardX + 150, nameTop + 40 + i * 80, `800 58px ${MINCHO}`, C.ink));
  ctx.textAlign = "center";
  pill(ctx, d.kikkyo, cx, pillTop, 110);
  d.lines.forEach((line, i) => text(ctx, line, cx, firstLine + i * lineStep, `600 76px ${MINCHO}`, C.ink));
  ctx.textAlign = "right";
  text(ctx, "ことりより", cardX + cardW - 190, signY, `700 40px ${MINCHO}`, C.muted2);
  drawKotori(ctx, cardX + cardW - 175, signY - 70, 110);
  ctx.textAlign = "center";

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

  // 4) Below the letter
  const footY = Math.min(cardY + cardH + 90, H - offset - 80);
  text(ctx, "#恋ことみくじ", cx, footY, `700 44px ${MARU}`, "#F9C9D6");
  if (footY + 56 < H - offset - 20) text(ctx, d.host, cx, footY + 56, `700 32px ${MARU}`, "#DFB5C5");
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
    "恋ことみくじ#今日のラッキーアクションカラータイム｜へTo.ことりより恋文あなた" + KIKKYO_LABEL[d.kikkyo];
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
