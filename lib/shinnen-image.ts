// 1080×1920 share image for 新年恋みくじ, in a New Year style (deep wine, gold frame,
// 青海波 waves, a gold sun). Drawn in the browser with <canvas>: no server cost.

import { KIKKYO_LABEL } from "./kikkyo";
import { H, loadFonts, MARU, MINCHO, roundRect, text, W, wrap } from "./share-image";
import type { ShinnenResult } from "./shinnen";

const GOLD = "#E2B86B";
const GOLD_SOFT = "#F3D58E";
const IVORY = "#FBF3E6";

function seigaiha(ctx: CanvasRenderingContext2D, top: number, height: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, top, W, height);
  ctx.clip();
  ctx.strokeStyle = "rgba(226,184,107,0.18)";
  ctx.lineWidth = 2;
  const w = 96;
  const h = 48;
  for (let row = 0; row * h < height + h; row++) {
    for (let col = -1; col * w < W + w; col++) {
      const cx = col * w + (row % 2 ? w / 2 : 0);
      const cy = top + row * h;
      for (const r of [44, 32, 20, 8]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export async function makeShinnenImage(r: ShinnenResult, host: string): Promise<Blob> {
  const level = KIKKYO_LABEL[r.main.kikkyo];
  const best = r.bestMonths.map((m) => `${m}月`).join("・");
  await loadFonts(`${r.year}新年恋みくじ謹賀恋ことみくじ追い風月次の一歩${level}${r.main.text.join("")}${r.main.next}${best}`);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  const cx = W / 2;
  ctx.textAlign = "center";

  // Background: deep wine with a warm glow and waves at the bottom
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#2A0710");
  bg.addColorStop(0.6, "#590D22");
  bg.addColorStop(1, "#3A0A18");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  seigaiha(ctx, H - 520, 520);

  // Gold rising sun behind the year
  const sun = ctx.createRadialGradient(cx, 330, 20, cx, 330, 260);
  sun.addColorStop(0, "rgba(243,213,142,0.55)");
  sun.addColorStop(1, "rgba(243,213,142,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 60, W, 560);

  // Double gold frame
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  roundRect(ctx, 48, 48, W - 96, H - 96, 36);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  roundRect(ctx, 66, 66, W - 132, H - 132, 28);
  ctx.stroke();

  text(ctx, "謹賀新年", cx, 200, `800 44px ${MINCHO}`, GOLD_SOFT);
  text(ctx, String(r.year), cx, 380, `800 190px ${MINCHO}`, GOLD);
  text(ctx, "新年恋みくじ", cx, 480, `800 64px ${MINCHO}`, IVORY);

  // Level pill
  ctx.font = `800 92px ${MINCHO}`;
  const pw = ctx.measureText(level).width + 150;
  const pillTop = 560;
  roundRect(ctx, cx - pw / 2, pillTop, pw, 160, 80);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.textBaseline = "middle";
  text(ctx, level, cx, pillTop + 84, `800 92px ${MINCHO}`, "#2A0710");
  ctx.textBaseline = "alphabetic";

  // Message on ivory paper
  const paperTop = 790;
  const lineStep = 100;
  ctx.font = `700 40px ${MARU}`;
  const nextLines = wrap(ctx, r.main.next, W - 360);
  const paperH = 120 + r.main.text.length * lineStep + 70 + nextLines.length * 56 + 60;
  roundRect(ctx, 120, paperTop, W - 240, paperH, 32);
  ctx.fillStyle = IVORY;
  ctx.fill();
  r.main.text.forEach((l, i) => text(ctx, l, cx, paperTop + 120 + i * lineStep, `800 62px ${MINCHO}`, "#2A1218"));
  const nextTop = paperTop + 120 + r.main.text.length * lineStep;
  text(ctx, "次の一歩", cx, nextTop + 10, `800 38px ${MARU}`, "#590D22");
  nextLines.forEach((l, i) => text(ctx, l, cx, nextTop + 70 + i * 56, `700 40px ${MARU}`, "#2A1218"));

  // Best months
  const bestTop = paperTop + paperH + 120;
  text(ctx, "恋の追い風月", cx, bestTop, `800 44px ${MARU}`, GOLD_SOFT);
  text(ctx, best, cx, bestTop + 100, `800 80px ${MINCHO}`, IVORY);

  text(ctx, "恋ことみくじ", cx, H - 190, `800 52px ${MINCHO}`, GOLD);
  text(ctx, host, cx, H - 120, `700 32px ${MARU}`, "rgba(251,243,230,0.8)");

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"));
}
