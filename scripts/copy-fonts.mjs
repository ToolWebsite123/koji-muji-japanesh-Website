// Copies the self-hosted Japanese fonts from @fontsource into public/fonts/
// and writes one stylesheet, public/fonts/fonts.css.
//
// One subset file per family/weight (4 files total: Zen Maru Gothic 400/700,
// Shippori Mincho 600/800), each containing only the glyphs the site's own
// text uses. A page therefore downloads at most 4 font files (measured
// 2026-12-21: the previous @fontsource piece split made a page download
// 49-89 small files). The 4 files are content-hashed and cached immutable
// for a year (lib/cache-headers.ts), so they are downloaded once and reused
// on every page; fonts load after first paint with font-display: swap
// (components/FontLoader.tsx), so they never block the first screen.
// A kanji typed by a visitor that the site's own text never uses falls back
// to the phone's own font for that character, as rare kanji already did.
//
// Subsetting needs python3 with fontTools + brotli (`pip install fonttools
// brotli`), which Cloudflare Workers Builds does not have (verified live
// 2026-12-21: the build fell back to the piece split, 268 @font-face rules).
// So the 4 subset files + fonts.css are ALSO committed under assets/fonts/:
// a build with fontTools regenerates and refreshes that folder; a build
// without it (or with KOI_NO_FONT_SUBSET=1, which simulates that) copies the
// committed files into public/fonts/ instead. Only if the committed files
// are missing too does the old @fontsource piece split below run.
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
// Committed copy of the subset output, for build machines without fontTools.
const committedDir = join(root, "assets", "fonts");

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
// Fingerprint of the glyph set, stored with the committed subsets so a
// fontTools-less build can warn when the site's text has outgrown them.
const charsHash = createHash("sha256").update(JSON.stringify([...usedList].sort((a, b) => a - b))).digest("hex").slice(0, 16);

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

// --- Merged subsets: one file per family/weight ---------------------------
// Returns true when the 4 merged files + fonts.css were written.
const MERGED_PY = `
import hashlib, io, json, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont

manifest = json.load(sys.stdin)
out = {}
for job in manifest["jobs"]:
    font = TTFont(job["src"])
    cmap = font.getBestCmap() or {}
    hits = [c for c in job["chars"] if c in cmap]
    opts = subset.Options(
        flavor="woff2",
        layout_features=["kern", "liga", "clig", "ccmp", "locl", "mark", "mkmk"],
        name_IDs=[0, 14],
        notdef_outline=True,
        recalc_bounds=True,
    )
    ss = subset.Subsetter(opts)
    ss.populate(unicodes=hits + [0x20])
    ss.subset(font)
    after = font.getBestCmap() or {}
    missing = [c for c in hits if c not in after]
    if missing:
        raise SystemExit(f"merged subset lost glyphs for {job['file']}: {missing[:8]}")
    buf = io.BytesIO()
    font.flavor = "woff2"
    font.save(buf)
    data = buf.getvalue()
    digest = hashlib.sha256(data).hexdigest()[:8]
    name = job["file"] + "." + digest + ".woff2"
    with open(os.path.join(manifest["tmpDir"], name), "wb") as fh:
        fh.write(data)
    out[job["file"]] = name
json.dump(out, sys.stdout)
`;

function tryMergedFonts() {
  if (process.env.KOI_NO_FONT_SUBSET) return false;
  const families = [
    { pkg: "zen-maru-gothic", family: "'Zen Maru Gothic'", weights: [400, 700] },
    { pkg: "shippori-mincho", family: "'Shippori Mincho'", weights: [600, 800] },
  ];
  const mergedJobs = [];
  for (const { pkg, family, weights } of families) {
    for (const w of weights) {
      mergedJobs.push({
        family,
        weight: w,
        file: `${pkg}-${w}`,
        src: join(root, "node_modules", "@fontsource", pkg, "files", `${pkg}-japanese-${w}-normal.woff2`),
        chars: usedList,
      });
    }
  }
  // Cache each subset under node_modules/.cache (keyed by source bytes,
  // character list and subsetting code) so repeat local builds are instant.
  const cacheDir = join(root, "node_modules", ".cache", "koi-fonts-merged");
  mkdirSync(cacheDir, { recursive: true });
  const names = new Map();
  const misses = [];
  for (const job of mergedJobs) {
    const key = createHash("sha256")
      .update(readFileSync(job.src))
      .update(JSON.stringify(job.chars))
      .update(MERGED_PY)
      .digest("hex");
    job.cachePath = join(cacheDir, `${key}.woff2`);
    if (existsSync(job.cachePath)) {
      const data = readFileSync(job.cachePath);
      const name = `${job.file}.${createHash("sha256").update(data).digest("hex").slice(0, 8)}.woff2`;
      writeFileSync(join(outDir, name), data);
      names.set(job.file, name);
    } else {
      misses.push(job);
    }
  }
  if (misses.length > 0) {
    const tmpDir = mkdtempSync(join(tmpdir(), "koi-fonts-merged-"));
    try {
      const manifest = JSON.stringify({ tmpDir, jobs: misses });
      const run = spawnSync("python3", ["-c", MERGED_PY], {
        input: manifest,
        encoding: "utf8",
        maxBuffer: 16 * 1024 * 1024,
      });
      if (run.status !== 0) {
        console.warn(
          `fonts: merged subsetting skipped (python3/fontTools/brotli unavailable?), using committed assets/fonts. ${String(run.stderr ?? "").trim().split("\n").pop() ?? ""}`,
        );
        return false;
      }
      const fresh = new Map(Object.entries(JSON.parse(run.stdout)));
      if (fresh.size !== misses.length) return false;
      for (const job of misses) {
        const name = fresh.get(job.file);
        copyFileSync(join(tmpDir, name), join(outDir, name));
        copyFileSync(join(tmpDir, name), job.cachePath);
        names.set(job.file, name);
      }
    } catch (e) {
      console.warn(`fonts: merged subsetting skipped (${e.message}), using committed assets/fonts.`);
      return false;
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  }
  const keep = new Set(["fonts.css", ...names.values()]);
  let css = "/* GENERATED by scripts/copy-fonts.mjs — do not edit. */\n";
  let totalBytes = 0;
  for (const job of mergedJobs) {
    const name = names.get(job.file);
    totalBytes += statSync(join(outDir, name)).size;
    css += `@font-face{font-family:${job.family};font-display:swap;font-weight:${job.weight};src:url(/fonts/${name}) format("woff2")}\n`;
  }
  for (const f of readdirSync(outDir)) if (!keep.has(f)) rmSync(join(outDir, f));
  writeFileSync(join(outDir, "fonts.css"), css);
  // Refresh the committed copy so fontTools-less builds (Cloudflare) ship
  // exactly these files. Commit assets/fonts/ whenever this changes it.
  mkdirSync(committedDir, { recursive: true });
  const committedKeep = new Set([...keep, "manifest.json"]);
  for (const f of keep) copyFileSync(join(outDir, f), join(committedDir, f));
  for (const f of readdirSync(committedDir)) if (!committedKeep.has(f)) rmSync(join(committedDir, f));
  writeFileSync(
    join(committedDir, "manifest.json"),
    JSON.stringify({ charsHash, files: [...names.values()].sort() }, null, 2) + "\n",
  );
  console.log(
    `fonts: ${names.size} merged subset files, fonts.css ${Math.round(css.length / 1024)} KB, fonts ${Math.round(totalBytes / 1024)} KB total`,
  );
  return true;
}

// No fontTools on this machine: ship the committed subsets. Returns true
// when assets/fonts/ held a complete set (fonts.css + every file it names).
function shipCommittedFonts() {
  try {
    const manifest = JSON.parse(readFileSync(join(committedDir, "manifest.json"), "utf8"));
    const files = ["fonts.css", ...manifest.files];
    if (!files.every((f) => existsSync(join(committedDir, f)))) return false;
    const keep = new Set(files);
    for (const f of files) copyFileSync(join(committedDir, f), join(outDir, f));
    for (const f of readdirSync(outDir)) if (!keep.has(f)) rmSync(join(outDir, f));
    if (manifest.charsHash !== charsHash) {
      console.warn(
        "fonts: WARNING site text changed since assets/fonts/ was generated; " +
          "new glyphs fall back to the system font until `npm run fonts` runs on a machine with fontTools and assets/fonts/ is committed.",
      );
    }
    const cssBytes = statSync(join(outDir, "fonts.css")).size;
    const totalBytes = manifest.files.reduce((n, f) => n + statSync(join(outDir, f)).size, 0);
    console.log(
      `fonts: ${manifest.files.length} committed subset files (no fontTools here), fonts.css ${Math.round(cssBytes / 1024)} KB, fonts ${Math.round(totalBytes / 1024)} KB total`,
    );
    return true;
  } catch {
    return false;
  }
}

if (tryMergedFonts()) process.exit(0);
if (shipCommittedFonts()) process.exit(0);

// --- Last resort: @fontsource pieces (no fontTools AND no committed subsets) ---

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
