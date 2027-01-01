// Builds the 1200×630 OGP images (the picture shown when a result link is
// shared on LINE / X) for every fortune, at build time.
//
// Why at build time: drawing an image with Japanese fonts takes 30–100 ms of
// CPU, but the Cloudflare free plan allows 10 ms per request. Static PNGs cost
// the Worker nothing. Nicknames are never on these images (privacy).
//
// Output:
//   public/og/<fortune id>-<hash>.png   (gitignored, rebuilt when text changes)
//   public/og/default-<hash>.png        (brand image, fallback)
//   lib/og-manifest.ts                  (id → image path, used by the result page)
//
// Runs automatically before `npm run dev` and `npm run build` (see package.json).

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { initWasm, Resvg } from "@resvg/resvg-wasm";
import satori from "satori";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "og");
const require = createRequire(import.meta.url);

// Bump when the design below changes, so every image is redrawn
const DESIGN_VERSION = "4";

// PRD Section 11 design tokens
const C = {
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

const KIKKYO = {
  daidaikichi: { label: "大大吉", bg: C.gold, fg: C.ink },
  daikichi: { label: "大吉", bg: C.primary, fg: "#FFFFFF" },
  chukichi: { label: "中吉", bg: "#A91F44", fg: "#FFFFFF" },
  shokichi: { label: "小吉", bg: "#F7BCCB", fg: C.ink },
  kichi: { label: "吉", bg: "#CFE3C8", fg: C.ink },
  suekichi: { label: "末吉", bg: "#D9CFE6", fg: C.ink },
  daikyo: { label: "大凶", bg: C.ink, fg: "#FFFFFF" },
};

const BRAND = "恋ことみくじ";
const HASHTAG = "#恋ことみくじ";
const TAGLINE = ["恋みくじで、", "いまの恋にやさしい一言を"];

// ---------- fonts ----------
// @fontsource splits each font into ~120 pieces by character range.
// Load only the .woff pieces that contain characters we actually draw.
// Satori only falls back between fonts with different names, so every piece
// gets its own name ("Shippori Mincho 800 3") and elements list them all.

const families = new Map(); // "Shippori Mincho|800" → "name1, name2, …"

// Style for text in one family + weight
function font(family, weight) {
  return { fontFamily: families.get(`${family}|${weight}`), fontWeight: weight };
}

function loadFont(pkg, family, weight, text) {
  const pkgDir = join(root, "node_modules", "@fontsource", pkg);
  const css = readFileSync(join(pkgDir, `${weight}.css`), "utf8");
  const codepoints = new Set([...text].map((ch) => ch.codePointAt(0)));
  const fonts = [];
  for (const block of css.split("@font-face").slice(1)) {
    const file = block.match(/url\(\.\/files\/([^)]+\.woff)\) format\('woff'\)/)?.[1];
    const range = block.match(/unicode-range:\s*([^;]+);/)?.[1];
    if (!file || !range) continue;
    const covers = range.split(",").some((part) => {
      const [a, b] = part.trim().replace("U+", "").split("-");
      const lo = parseInt(a, 16);
      const hi = b ? parseInt(b, 16) : lo;
      for (const cp of codepoints) if (cp >= lo && cp <= hi) return true;
      return false;
    });
    if (!covers) continue;
    const name = `${family} ${weight} ${fonts.length}`;
    fonts.push({ name, weight, style: "normal", data: readFileSync(join(pkgDir, "files", file)) });
  }
  families.set(`${family}|${weight}`, fonts.map((f) => f.name).join(", "));
  return fonts;
}

// ---------- tiny element helper (satori takes React-like objects) ----------

function h(type, style, ...children) {
  const flat = children.flat().filter((c) => c !== null && c !== undefined && c !== false);
  return { type, props: { style: { display: "flex", ...style }, children: flat.length === 1 ? flat[0] : flat } };
}

// Card frame shared by every image
function frame(...content) {
  return h(
    "div",
    { width: "100%", height: "100%", backgroundColor: C.bg, padding: 36 },
    h(
      "div",
      {
        flex: 1,
        flexDirection: "column",
        backgroundColor: C.surface,
        border: `3px solid ${C.line}`,
        borderRadius: 32,
      },
      // No overflow:hidden here: resvg drops text inside rounded clip masks
      h("div", { height: 12, backgroundColor: C.primary, borderRadius: "29px 29px 0 0" }),
      h(
        "div",
        { flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "8px 48px" },
        ...content,
      ),
      h(
        "div",
        {
          justifyContent: "space-between",
          alignItems: "center",
          padding: "18px 44px",
          backgroundColor: C.soft,
          borderRadius: "0 0 29px 29px",
        },
        h("div", { ...font("Shippori Mincho", 800), fontSize: 34, color: C.primaryDark }, BRAND),
        h("div", { ...font("Zen Maru Gothic", 700), fontSize: 28, color: C.primaryDark }, HASHTAG),
      ),
    ),
  );
}

function fortuneImage(f) {
  const k = KIKKYO[f.kikkyo];
  return frame(
    h("div", { ...font("Zen Maru Gothic", 700), fontSize: 26, color: C.muted2 }, "今日の恋みくじ"),
    h(
      "div",
      {
        marginTop: 14,
        padding: "6px 40px 6px 48px", // letterSpacing adds space after the last character
        borderRadius: 999,
        backgroundColor: k.bg,
        color: k.fg,
        ...font("Shippori Mincho", 800),
        fontSize: 64,
        letterSpacing: 8,
      },
      k.label,
    ),
    h(
      "div",
      { flexDirection: "column", alignItems: "center", marginTop: 26 },
      f.text.map((line) =>
        h("div", { ...font("Shippori Mincho", 600), fontSize: 46, color: C.ink, lineHeight: 1.55 }, line),
      ),
    ),
  );
}

function defaultImage() {
  return frame(
    h(
      "div",
      { ...font("Shippori Mincho", 800), fontSize: 92, color: C.primary, letterSpacing: 6 },
      BRAND,
    ),
    h(
      "div",
      { flexDirection: "column", alignItems: "center", marginTop: 28 },
      TAGLINE.map((line) =>
        h("div", { ...font("Shippori Mincho", 600), fontSize: 44, color: C.ink, lineHeight: 1.5 }, line),
      ),
    ),
  );
}

// One share image per tool page: plain title text on wine/gold, no
// numbers, ratings or counts. Titles are the pages' own names.
const PAGE_OG = [
  { slug: "aisho", title: "ふたり相性みくじ" },
  { slug: "signs", title: "脈ありサインチェック" },
  { slug: "love-type", title: "恋愛タイプ診断" },
  { slug: "soulmate", title: "ソウルメイト診断" },
  { slug: "kataomoi", title: "片思い占い" },
  { slug: "fukuen", title: "復縁占い" },
  { slug: "shinnen", title: "新年恋みくじ" },
  { slug: "season", title: "季節の恋みくじ" },
  { slug: "print", title: "印刷できる恋みくじ" },
  { slug: "words", title: "恋の言葉辞典" },
  { slug: "calendar", title: "大安カレンダー" },
  { slug: "tarot", title: "恋愛タロット" },
  { slug: "tanjoubi", title: "誕生日占い" },
  { slug: "jinja", title: "縁結び神社" },
  { slug: "omikuji-junban", title: "おみくじ順番" },
  { slug: "tools", title: "占い・診断いちらん" },
  { slug: "signs-line", title: "脈ありLINEサイン" },
  { slug: "signs-shokuba", title: "職場の脈ありサイン" },
  { slug: "love-type-aisho", title: "恋愛タイプ相性" },
  { slug: "worry", title: "恋の悩みガイド" },
  { slug: "faq", title: "よくある質問" },
  { slug: "about-mikuji", title: "恋ことみくじのしくみ" },
  { slug: "column", title: "恋のコラム" },
  { slug: "seiza", title: "今日の星座恋愛運" },
  { slug: "ema", title: "恋の絵馬" },
  { slug: "enkyori", title: "遠距離恋愛占い" },
  { slug: "ketsueki", title: "血液型相性" },
  // Audit M1: guide/news/kotoba index + every worry theme, column
  // article and love-type pair gets its own share image too.
  { slug: "guide", title: "使い方ガイド" },
  { slug: "news", title: "お知らせ" },
  { slug: "kotoba", title: "恋みくじの言葉" },
  { slug: "worry-kataomoi", title: "片思い中のあなたへ" },
  { slug: "worry-henshin-machi", title: "返信待ちのあなたへ" },
  { slug: "worry-kokuhaku", title: "告白しようか迷っているあなたへ" },
  { slug: "worry-koukaichu", title: "交際中のあなたへ" },
  { slug: "worry-shitsuren", title: "失恋したばかりのあなたへ" },
  { slug: "worry-fukuen", title: "復縁したいあなたへ" },
  { slug: "worry-deai", title: "出会いがほしいあなたへ" },
  { slug: "worry-enkyori", title: "遠距離恋愛中のあなたへ" },
  { slug: "column-valentine-kokuhaku", title: "バレンタイン告白の伝え方" },
  { slug: "column-white-day-okaeshi", title: "ホワイトデーのお返しの選び方" },
  { slug: "column-tanabata-negai", title: "七夕の願い事と恋愛" },
  { slug: "column-natsu-matsuri-kokuhaku", title: "夏祭りで告白するなら" },
  { slug: "column-sotsugyo-kokuhaku", title: "卒業告白の伝え方" },
  { slug: "column-kekka-no-mikata", title: "恋みくじ結果の見方" },
  { slug: "love-type-pair-hidamari-hidamari", title: "ひだまりことり×ひだまりことり" },
  { slug: "love-type-pair-hidamari-nagareboshi", title: "ひだまりことり×ながれぼしことり" },
  { slug: "love-type-pair-hidamari-hanabi", title: "ひだまりことり×はなびことり" },
  { slug: "love-type-pair-hidamari-kazaguruma", title: "ひだまりことり×かざぐるまことり" },
  { slug: "love-type-pair-hidamari-tegami", title: "ひだまりことり×てがみことり" },
  { slug: "love-type-pair-hidamari-tsukiyo", title: "ひだまりことり×つきよことり" },
  { slug: "love-type-pair-hidamari-komorebi", title: "ひだまりことり×こもれびことり" },
  { slug: "love-type-pair-hidamari-oshibana", title: "ひだまりことり×おしばなことり" },
  { slug: "love-type-pair-nagareboshi-nagareboshi", title: "ながれぼしことり×ながれぼしことり" },
  { slug: "love-type-pair-nagareboshi-hanabi", title: "ながれぼしことり×はなびことり" },
  { slug: "love-type-pair-nagareboshi-kazaguruma", title: "ながれぼしことり×かざぐるまことり" },
  { slug: "love-type-pair-nagareboshi-tegami", title: "ながれぼしことり×てがみことり" },
  { slug: "love-type-pair-nagareboshi-tsukiyo", title: "ながれぼしことり×つきよことり" },
  { slug: "love-type-pair-nagareboshi-komorebi", title: "ながれぼしことり×こもれびことり" },
  { slug: "love-type-pair-nagareboshi-oshibana", title: "ながれぼしことり×おしばなことり" },
  { slug: "love-type-pair-hanabi-hanabi", title: "はなびことり×はなびことり" },
  { slug: "love-type-pair-hanabi-kazaguruma", title: "はなびことり×かざぐるまことり" },
  { slug: "love-type-pair-hanabi-tegami", title: "はなびことり×てがみことり" },
  { slug: "love-type-pair-hanabi-tsukiyo", title: "はなびことり×つきよことり" },
  { slug: "love-type-pair-hanabi-komorebi", title: "はなびことり×こもれびことり" },
  { slug: "love-type-pair-hanabi-oshibana", title: "はなびことり×おしばなことり" },
  { slug: "love-type-pair-kazaguruma-kazaguruma", title: "かざぐるまことり×かざぐるまことり" },
  { slug: "love-type-pair-kazaguruma-tegami", title: "かざぐるまことり×てがみことり" },
  { slug: "love-type-pair-kazaguruma-tsukiyo", title: "かざぐるまことり×つきよことり" },
  { slug: "love-type-pair-kazaguruma-komorebi", title: "かざぐるまことり×こもれびことり" },
  { slug: "love-type-pair-kazaguruma-oshibana", title: "かざぐるまことり×おしばなことり" },
  { slug: "love-type-pair-tegami-tegami", title: "てがみことり×てがみことり" },
  { slug: "love-type-pair-tegami-tsukiyo", title: "てがみことり×つきよことり" },
  { slug: "love-type-pair-tegami-komorebi", title: "てがみことり×こもれびことり" },
  { slug: "love-type-pair-tegami-oshibana", title: "てがみことり×おしばなことり" },
  { slug: "love-type-pair-tsukiyo-tsukiyo", title: "つきよことり×つきよことり" },
  { slug: "love-type-pair-tsukiyo-komorebi", title: "つきよことり×こもれびことり" },
  { slug: "love-type-pair-tsukiyo-oshibana", title: "つきよことり×おしばなことり" },
  { slug: "love-type-pair-komorebi-komorebi", title: "こもれびことり×こもれびことり" },
  { slug: "love-type-pair-komorebi-oshibana", title: "こもれびことり×おしばなことり" },
  { slug: "love-type-pair-oshibana-oshibana", title: "おしばなことり×おしばなことり" },
];

function pageImage(title) {
  return h(
    "div",
    { width: "100%", height: "100%", backgroundColor: "#590d22", padding: 36 },
    h(
      "div",
      {
        flex: 1,
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        border: `3px solid ${C.gold}`,
        borderRadius: 32,
        padding: "8px 48px",
      },
      h("div", { ...font("Zen Maru Gothic", 700), fontSize: 30, color: C.gold, letterSpacing: 6 }, BRAND),
      h(
        "div",
        // Long titles (worry/column/pair names) step down so they stay
        // on at most two lines inside the frame.
        { marginTop: 30, ...font("Shippori Mincho", 800), fontSize: title.length > 13 ? 60 : title.length > 10 ? 72 : 88, color: "#FFF8F5", letterSpacing: 4, textAlign: "center" },
        title,
      ),
      h("div", { marginTop: 34, width: 180, height: 4, backgroundColor: C.gold, borderRadius: 2 }),
    ),
  );
}

// ---------- main ----------

const fortunes = JSON.parse(readFileSync(join(root, "data", "fortunes.json"), "utf8"));

const jobs = [
  { id: "default", key: TAGLINE.join(""), make: defaultImage },
  ...PAGE_OG.map((p) => ({ id: `page-${p.slug}`, slug: p.slug, key: `page|${p.title}`, make: () => pageImage(p.title) })),
  ...fortunes.map((f) => ({ id: f.id, key: `${f.kikkyo}|${f.text.join("|")}`, make: () => fortuneImage(f) })),
];

const hash = (s) => createHash("sha1").update(`${DESIGN_VERSION}|${s}`).digest("hex").slice(0, 8);
for (const job of jobs) job.file = `${job.id}-${hash(job.key)}.png`;

mkdirSync(outDir, { recursive: true });
const todo = jobs.filter((j) => !existsSync(join(outDir, j.file)));

if (todo.length > 0) {
  // Every character drawn on any image
  const allText =
    BRAND + HASHTAG + "今日の恋みくじ" + TAGLINE.join("") +
    Object.values(KIKKYO).map((k) => k.label).join("") +
    PAGE_OG.map((p) => p.title).join("") +
    fortunes.map((f) => f.text.join("")).join("");

  const fonts = [
    ...loadFont("shippori-mincho", "Shippori Mincho", 600, allText),
    ...loadFont("shippori-mincho", "Shippori Mincho", 800, allText),
    ...loadFont("zen-maru-gothic", "Zen Maru Gothic", 700, allText),
  ];

  await initWasm(readFileSync(require.resolve("@resvg/resvg-wasm/index_bg.wasm")));

  for (const job of todo) {
    const svg = await satori(job.make(), { width: 1200, height: 630, fonts });
    const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
    writeFileSync(join(outDir, job.file), png);
  }
}

// Remove images of fortunes that changed or were deleted
const keep = new Set(jobs.map((j) => j.file));
let removed = 0;
for (const name of readdirSync(outDir)) {
  if (!keep.has(name)) {
    rmSync(join(outDir, name));
    removed++;
  }
}

// Map for the result page
const entries = jobs
  .filter((j) => j.id !== "default" && !j.slug)
  .map((j) => `  ${j.id}: "/og/${j.file}",`)
  .join("\n");
const manifest = `// GENERATED by scripts/gen-og.mjs — do not edit.
// Fortune id → OGP image path (1200×630, in public/og/).

export const OG_DEFAULT = "/og/${jobs[0].file}";

export const OG_IMAGES: Record<string, string> = {
${entries}
};

// Tool page slug → its own share image path (title text, wine/gold)
export const OG_PAGES: Record<string, string> = {
${jobs
  .filter((j) => j.slug)
  .map((j) => `  "${j.slug}": "/og/${j.file}",`)
  .join("\n")}
};
`;
const manifestPath = join(root, "lib", "og-manifest.ts");
if (!existsSync(manifestPath) || readFileSync(manifestPath, "utf8") !== manifest) writeFileSync(manifestPath, manifest);

console.log(`og: ${todo.length} drawn, ${jobs.length - todo.length} unchanged, ${removed} removed`);
