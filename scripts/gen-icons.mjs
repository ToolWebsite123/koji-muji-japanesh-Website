// Draws the app icons (PWA, home screen, favicon) from one SVG design.
// Run once after changing the design: `npm run icons`. The PNGs are committed.
//
// Design: Section 11 primary pink, a white omikuji box with a stick and a heart.
// The maskable icon keeps everything inside the central safe zone (80%).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { initWasm, Resvg } from "@resvg/resvg-wasm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "icons");
const require = createRequire(import.meta.url);

const PRIMARY = "#D6305A";
const DARK = "#A91F44";
const GOLD = "#E2B86B";

// Artwork on a 512 canvas; `scale` shrinks it around the center (maskable safe zone)
function art(scale) {
  const t = `translate(256 256) scale(${scale}) translate(-256 -256)`;
  return `
  <g transform="${t}">
    <!-- stick -->
    <rect x="262" y="70" width="34" height="170" rx="17" fill="${GOLD}" transform="rotate(18 279 155)"/>
    <!-- box -->
    <rect x="136" y="190" width="240" height="250" rx="36" fill="#FFFFFF"/>
    <rect x="136" y="190" width="240" height="56" rx="28" fill="#FDE6EC"/>
    <!-- heart -->
    <path d="M256 395 C 196 352 176 324 176 296 C 176 272 195 254 218 254 C 234 254 248 263 256 277 C 264 263 278 254 294 254 C 317 254 336 272 336 296 C 336 324 316 352 256 395 Z" fill="${PRIMARY}"/>
  </g>`;
}

function svg({ size = 512, rounded, scale }) {
  const bg = rounded
    ? `<rect width="512" height="512" rx="112" fill="${PRIMARY}"/>`
    : `<rect width="512" height="512" fill="${PRIMARY}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PRIMARY}"/><stop offset="1" stop-color="${DARK}"/></linearGradient></defs>
  ${bg.replace(`fill="${PRIMARY}"`, 'fill="url(#g)"')}
  ${art(scale)}
</svg>`;
}

await initWasm(readFileSync(require.resolve("@resvg/resvg-wasm/index_bg.wasm")));
mkdirSync(out, { recursive: true });

function png(name, size, opts) {
  const r = new Resvg(svg({ ...opts, size: 512 }), { fitTo: { mode: "width", value: size } });
  writeFileSync(join(out, name), r.render().asPng());
  console.log(`icons: ${name}`);
}

png("icon-192.png", 192, { rounded: true, scale: 1 });
png("icon-512.png", 512, { rounded: true, scale: 1 });
// Full-bleed background, art inside the safe zone: Android crops it to any shape
png("maskable-512.png", 512, { rounded: false, scale: 0.72 });
// iOS adds its own rounded corners
png("apple-touch-icon.png", 180, { rounded: false, scale: 0.86 });
writeFileSync(join(root, "public", "favicon.svg"), svg({ rounded: true, scale: 1 }));
console.log("icons: favicon.svg");
