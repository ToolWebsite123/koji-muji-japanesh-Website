// After `vite build`: writes the list of built scripts/styles into the
// service worker (PRD G7), and a version so old caches are dropped on deploy.
// Fonts (~200 files) are not precached: they are cached when used.

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const assets = join(root, ".cloudflare", "output", "v1", "workers", "default", "assets");
const swPath = join(assets, "sw.js");

if (!existsSync(swPath)) {
  console.error("sw-precache: build output not found, skipped");
  process.exit(0);
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
}

const files = walk(join(assets, "_next", "static"))
  .filter((f) => /\.(js|css)$/.test(f))
  .map((f) => `/${relative(assets, f).split("\\").join("/")}`)
  .toSorted();

// fonts.css keeps its name, so its content is part of the version.
// sw.js itself is part of the version too: a worker-logic-only change
// (e.g. the NO_CACHE list) must bump the static cache name, not reuse it.
let sw = readFileSync(swPath, "utf8");
const version = createHash("sha256")
  .update(files.join("\n"))
  .update(readFileSync(join(assets, "fonts", "fonts.css")))
  .update(sw)
  .digest("hex")
  .slice(0, 10);
sw = sw
  .replace('const VERSION = "dev";', `const VERSION = "${version}";`)
  .replace("const PRECACHE = [];", `const PRECACHE = ${JSON.stringify(files)};`);
writeFileSync(swPath, sw);
console.log(`sw-precache: ${files.length} files, version ${version}`);
