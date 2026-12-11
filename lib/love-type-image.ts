// 1080×1920 share image for 恋愛タイプ診断, drawn in the browser (no server cost).

import { drawKotori, H, loadFonts, MARU, MINCHO, roundRect, text, W, wrap } from "./share-image";
import type { LoveType } from "./love-type";
import { ITEM_PATHS } from "./love-type-items";

export async function makeLoveTypeImage(t: LoveType, matchName: string, host: string): Promise<Blob> {
  await loadFonts(`恋愛タイプ診断わたしはタイプ相性のいいタイプ恋ことみくじ${t.name}${t.catch}${t.strengths.join("")}${matchName}`);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  const cx = W / 2;
  ctx.textAlign = "center";

  // Cream paper with a band in the type's color
  ctx.fillStyle = "#F8F1E6";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = t.color;
  ctx.globalAlpha = 0.18;
  ctx.fillRect(0, 0, W, 720);
  ctx.globalAlpha = 1;

  text(ctx, "恋愛タイプ診断", cx, 150, `800 44px ${MARU}`, "#590D22");
  text(ctx, "わたしは…", cx, 230, `700 40px ${MARU}`, "#5E4B4F");

  // Circle + ことり + item
  ctx.beginPath();
  ctx.arc(cx, 470, 200, 0, Math.PI * 2);
  ctx.fillStyle = `${t.color}40`;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = t.color;
  ctx.stroke();
  drawKotori(ctx, cx - 170, 330, 320);
  ctx.save();
  ctx.translate(cx + 80, 270);
  ctx.scale(4, 4);
  for (const p of ITEM_PATHS[t.item]) {
    ctx.fillStyle = p.fill;
    ctx.fill(new Path2D(p.d));
  }
  ctx.restore();

  text(ctx, t.name, cx, 820, `800 96px ${MINCHO}`, "#2A1218");
  ctx.font = `700 44px ${MARU}`;
  wrap(ctx, t.catch, W - 220).forEach((l, i) => text(ctx, l, cx, 920 + i * 62, `700 44px ${MARU}`, t.color));

  const boxTop = 1080;
  roundRect(ctx, 110, boxTop, W - 220, 400, 36);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  t.strengths.forEach((s, i) => text(ctx, `♡ ${s}`, cx, boxTop + 110 + i * 100, `700 46px ${MARU}`, "#2A1218"));

  text(ctx, "相性のいいタイプ", cx, 1600, `700 40px ${MARU}`, "#5E4B4F");
  text(ctx, matchName, cx, 1680, `800 60px ${MINCHO}`, "#590D22");
  text(ctx, "恋ことみくじ", cx, H - 110, `800 48px ${MINCHO}`, "#590D22");
  text(ctx, host, cx, H - 50, `700 30px ${MARU}`, "#5E4B4F");

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"));
}
