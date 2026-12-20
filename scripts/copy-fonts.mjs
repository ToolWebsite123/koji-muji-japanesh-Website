// Copies the self-hosted Japanese fonts from @fontsource into public/fonts/
// and writes one stylesheet, public/fonts/fonts.css.
//
// @fontsource splits each weight into ~120 small files; the browser downloads only
// the pieces whose characters are on the page. We keep only the pieces that the site's
// own text uses (about 4 in 10), and each unicode-range is trimmed to the characters
// the site actually uses, so the stylesheet stays small and style/layout is quick on
// phones (the full ranges made fonts.css 112 KB of mostly range lists).
// A kanji typed by a visitor that the site's own text never uses falls back to the
// phone's own font for that character, as rare kanji already did.
//
// Each kept piece is then re-subset to only the glyphs the site's own text uses
// in that piece (a piece holds ~100 glyphs, the site often uses a handful), which
// cuts the downloaded bytes by about two thirds with no visual change: every
// character the site renders keeps the same font and weight. Subsetting needs
// python3 with fontTools + brotli (`pip install fonttools brotli`); without it
// the original @fontsource pieces are copied instead and the build still works,
// just with bigger font files. Subset files carry a content hash in their name
// so the year-long immutable cache (lib/cache-headers.ts) never serves a stale
// subset after the site's text grows. Set KOI_NO_FONT_SUBSET=1 to skip subsetting.
//
// Runs automatically before `npm run dev` and `npm run build` (see package.json).

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, globSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "fonts");

// 500 is left out on purpose: medium text uses 400 and saves about 6 files per page
const FONTS = [
  { pkg: "zen-maru-gothic", weights: [400, 700] },
  { pkg: "shippori-mincho", weights: [600, 800] },
];

// Every character in the site's own text
const used = new Set();
for (const file of globSync(["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}", "lib/**/*.ts", "data/*.json"], { cwd: root })) {
  if (file.includes(".test.")) continue;
  for (const c of readFileSync(join(root, file), "utf8")) used.add(c.codePointAt(0));
}
const usedList = [...used].filter((c) => c > 0x20);

// The characters of a piece's unicode-range that the site's own text uses,
// plus those characters as a compact range list (consecutive codepoints
// merged), or null when the piece holds nothing the site uses.
function trimmedRange(unicodeRange) {
  const ranges = unicodeRange.split(",").map((r) => {
    const [a, b] = r.trim().replace(/^U\+/i, "").split("-");
    return [parseInt(a, 16), parseInt(b ?? a, 16)];
  });
  const hits = usedList.filter((c) => ranges.some(([a, b]) => c >= a && c <= b)).sort((x, y) => x - y);
  if (hits.length === 0) return null;
  const hex = (c) => c.toString(16);
  const parts = [];
  let start = hits[0];
  let prev = hits[0];
  for (const c of hits.slice(1)) {
    if (c === prev + 1) {
      prev = c;
      continue;
    }
    parts.push(start === prev ? `U+${hex(start)}` : `U+${hex(start)}-${hex(prev)}`);
    start = prev = c;
  }
  parts.push(start === prev ? `U+${hex(start)}` : `U+${hex(start)}-${hex(prev)}`);
  return { range: parts.join(","), chars: hits };
}

mkdirSync(outDir, { recursive: true });

// One job per kept piece
const jobs = [];
for (const { pkg, weights } of FONTS) {
  const pkgDir = join(root, "node_modules", "@fontsource", pkg);
  for (const w of weights) {
    for (const [, rule] of readFileSync(join(pkgDir, `${w}.css`), "utf8").matchAll(/@font-face \{([^}]*)\}/g)) {
      const family = /font-family: ([^;]+);/.exec(rule)[1];
      const range = /unicode-range: ([^;]+);/.exec(rule)[1];
      const file = /url\(\.\/files\/([^)]+\.woff2)\)/.exec(rule)[1]; // woff2: every modern browser
      const trimmed = trimmedRange(range);
      if (!trimmed) continue;
      jobs.push({ family, weight: w, file, src: join(pkgDir, "files", file), ...trimmed });
    }
  }
}

// Re-subset every piece to the glyphs the site uses, in one python3 run.
// Returns a Map of original file name -> subset file name (hashed), or null
// when python3/fontTools/brotli is unavailable or anything fails; the caller
// then copies the original pieces, so a build never breaks over fonts.
const SUBSET_PY = `
import hashlib, io, json, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont

manifest = json.load(sys.stdin)
out = {}
for job in manifest["jobs"]:
    font = TTFont(job["src"])
    original_cmap = font.getBestCmap() or {}
    opts = subset.Options(
        flavor="woff2",
        layout_features=["kern", "liga", "clig", "ccmp", "locl", "mark", "mkmk"],
        # Copyright + license URL only; the family name comes from @font-face
        name_IDs=[0, 14],
        notdef_outline=True,
        recalc_bounds=True,
    )
    ss = subset.Subsetter(opts)
    ss.populate(unicodes=job["chars"] + [0x20])
    ss.subset(font)
    # Every character the original piece had must survive subsetting.
    # (A character in the unicode-range but never in the piece, e.g. ≈ in
    # Zen Maru, already fell back to the phone's font before subsetting.)
    cmap = font.getBestCmap() or {}
    missing = [c for c in job["chars"] if c in original_cmap and c not in cmap]
    if missing:
        raise SystemExit(f"subset lost glyphs for {job['file']}: {missing[:8]}")
    buf = io.BytesIO()
    font.flavor = "woff2"
    font.save(buf)
    data = buf.getvalue()
    digest = hashlib.sha256(data).hexdigest()[:8]
    name = job["file"].removesuffix(".woff2") + "." + digest + ".woff2"
    with open(os.path.join(manifest["tmpDir"], name), "wb") as fh:
        fh.write(data)
    out[job["file"]] = name
json.dump(out, sys.stdout)
`;

function subsetPieces() {
  if (process.env.KOI_NO_FONT_SUBSET) return null;
  // Subsetting 232 pieces takes ~20 s; cache each result under
  // node_modules/.cache keyed by the piece bytes, the character list and
  // the subsetting code above, so repeat local builds are instant. A fresh
  // checkout (CI/Cloudflare) subsets once, as before.
  const cacheDir = join(root, "node_modules", ".cache", "koi-fonts");
  mkdirSync(cacheDir, { recursive: true });
  const names = new Map();
  const misses = [];
  for (const job of jobs) {
    const key = createHash("sha256")
      .update(readFileSync(job.src))
      .update(JSON.stringify(job.chars))
      .update(SUBSET_PY)
      .digest("hex");
    job.cachePath = join(cacheDir, `${key}.woff2`);
    if (existsSync(job.cachePath)) {
      const data = readFileSync(job.cachePath);
      const name = `${job.file.replace(/\.woff2$/, "")}.${createHash("sha256").update(data).digest("hex").slice(0, 8)}.woff2`;
      writeFileSync(join(outDir, name), data);
      names.set(job.file, name);
    } else {
      misses.push(job);
    }
  }
  if (misses.length === 0) return names;
  const tmpDir = mkdtempSync(join(tmpdir(), "koi-fonts-"));
  try {
    const manifest = JSON.stringify({ tmpDir, jobs: misses.map(({ file, src, chars }) => ({ file, src, chars })) });
    const run = spawnSync("python3", ["-c", SUBSET_PY], { input: manifest, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
    if (run.status !== 0) {
      console.warn(`fonts: subsetting skipped (python3/fontTools/brotli unavailable?), copying original pieces. ${String(run.stderr ?? "").trim().split("\n").pop() ?? ""}`);
      return null;
    }
    const fresh = new Map(Object.entries(JSON.parse(run.stdout)));
    if (fresh.size !== misses.length) return null;
    for (const job of misses) {
      const name = fresh.get(job.file);
      copyFileSync(join(tmpDir, name), join(outDir, name));
      copyFileSync(join(tmpDir, name), job.cachePath);
      names.set(job.file, name);
    }
    return names;
  } catch (e) {
    console.warn(`fonts: subsetting skipped (${e.message}), copying original pieces.`);
    return null;
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const subsetNames = subsetPieces();
let css = "/* GENERATED by scripts/copy-fonts.mjs — do not edit. */\n";
const keep = new Set(["fonts.css"]);
let totalBytes = 0;
let originalBytes = 0;

for (const job of jobs) {
  const name = subsetNames?.get(job.file) ?? job.file;
  if (!subsetNames) copyFileSync(job.src, join(outDir, name));
  keep.add(name);
  totalBytes += statSync(join(outDir, name)).size;
  originalBytes += statSync(job.src).size;
  css += `@font-face{font-family:${job.family};font-display:swap;font-weight:${job.weight};src:url(/fonts/${name}) format("woff2");unicode-range:${job.range}}\n`;
}

// This folder is generated: remove pieces that are no longer used
for (const f of readdirSync(outDir)) if (!keep.has(f)) rmSync(join(outDir, f));

writeFileSync(join(outDir, "fonts.css"), css);
const kb = (n) => Math.round(n / 1024);
console.log(
  `fonts: ${keep.size - 1} files, fonts.css ${kb(css.length)} KB, pieces ${kb(totalBytes)} KB` +
    (subsetNames ? ` (subset from ${kb(originalBytes)} KB)` : " (original pieces, not subset)"),
);
