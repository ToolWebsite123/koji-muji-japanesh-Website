// Arrow step images (owner order 2027-01-01: videos hatao, arrow wali
// step images lagao). For each main page: 3 real screenshots with a big
// arrow + number circle + short Japanese caption baked in. Two cuts per
// step: mobile 390px and desktop 1280px, so each device sees its own
// layout. Output: public/guide-steps/<slug>-<step>.webp (mobile) and
// <slug>-<step>-desktop.webp. Needs a running server (vite preview).
// Usage: node scripts/gen-guide-steps.mjs [baseURL] [slug ...]
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const [base = "http://localhost:5199", ...only] = process.argv.slice(2);
const OUT = "public/guide-steps";

// Each step: open `page`, optionally `act` (real interaction so the
// screenshot shows the true state), then arrow to the element whose
// visible text / placeholder contains `target`.
const GUIDES = [
  { slug: "home-draw", steps: [
    { page: "/", target: "恋みくじをひく", caption: "「恋みくじをひく」をタップ" },
    { page: "/draw", target: "例：ゆい", caption: "ニックネームと恋の状況を選ぶ",
      act: async (p) => { await p.getByPlaceholder("例：ゆい").fill("ゆい"); } },
    { page: "/draw", target: "7番", caption: "札を選んで、みくじをひく" },
  ]},
  { slug: "aisho", steps: [
    { page: "/aisho", target: "例：さくら", caption: "ふたりのニックネームを入れる",
      act: async (p) => { await p.getByPlaceholder("例：さくら").fill("さくら"); await p.getByPlaceholder("例：はると").fill("はると"); } },
    { page: "/aisho", target: "相性みくじをひく", caption: "「相性みくじをひく」をタップ",
      act: async (p) => { await p.getByPlaceholder("例：さくら").fill("さくら"); await p.getByPlaceholder("例：はると").fill("はると"); } },
    { page: "/aisho", target: "相性", caption: "相性％とアドバイスを読む",
      act: async (p) => {
        await p.getByPlaceholder("例：さくら").fill("さくら");
        await p.getByPlaceholder("例：はると").fill("はると");
        await p.getByRole("button", { name: "相性みくじをひく" }).click();
        await p.waitForTimeout(1200);
      }, targetAfter: "%" },
  ]},
  { slug: "signs", steps: [
    { page: "/signs", target: "はい", caption: "質問に「はい・いいえ」で答える" },
    { page: "/signs", target: "はい", caption: "10問すべてに答えていく",
      act: async (p) => { for (let i = 0; i < 3; i++) { await p.getByRole("button", { name: "はい", exact: true }).click(); await p.waitForTimeout(350); } } },
    { page: "/signs", target: "結果", caption: "結果と次の一歩を確認する",
      act: async (p) => { for (let i = 0; i < 10; i++) { await p.getByRole("button", { name: "はい", exact: true }).click(); await p.waitForTimeout(300); } await p.waitForTimeout(800); },
      targetAfter: "見つかったサイン" },
  ]},
  { slug: "love-type", steps: [
    { page: "/love-type", target: "自分から話しかけてみる", caption: "当てはまるほうを選ぶ" },
    { page: "/love-type", target: "まずは遠くから様子を見る", caption: "12問すべてに答えていく",
      act: async (p) => { for (let i = 0; i < 3; i++) { await p.locator("main button").filter({ hasNotText: "モード" }).first().click(); await p.waitForTimeout(350); } } },
    { page: "/love-type", target: "タイプ", caption: "自分の恋愛タイプを知る",
      act: async (p) => {
        for (let i = 0; i < 12; i++) {
          const btns = p.locator("main button");
          const n = await btns.count();
          let clicked = false;
          for (let j = 0; j < n; j++) {
            const t = await btns.nth(j).innerText().catch(() => "");
            if (t && !t.includes("モード") && t.length > 3) { await btns.nth(j).click(); clicked = true; break; }
          }
          if (!clicked) break;
          await p.waitForTimeout(300);
        }
        await p.waitForTimeout(800);
      }, targetAfter: "あなたの恋愛タイプ" },
  ]},
  { slug: "calendar", steps: [
    { page: "/calendar", target: "2027年", caption: "今月のカレンダーを見る", targetAlt: "年" },
    { page: "/calendar", target: "大安", caption: "「大安」の日を確認する" },
    { page: "/calendar", target: "次の月", caption: "大切な日の参考にする" },
  ]},
  { slug: "tarot", steps: [
    { page: "/tarot", target: "3枚引き（相手の気持ち）", caption: "1枚引きか3枚引きを選ぶ" },
    { page: "/tarot", target: "カードを引く", caption: "「カードを引く」をタップ",
      act: async (p) => { await p.getByRole("button", { name: /3枚引き/ }).first().click(); await p.waitForTimeout(400); } },
    { page: "/tarot", target: "意味", caption: "カードの意味を読む",
      act: async (p) => {
        await p.getByRole("button", { name: /3枚引き/ }).first().click(); await p.waitForTimeout(300);
        await p.getByRole("button", { name: "カードを引く" }).click(); await p.waitForTimeout(1600);
      }, targetAfter: "相手の今日の気分" },
  ]},
  { slug: "tanjoubi-seiza", steps: [
    { page: "/tanjoubi", target: "恋の傾向を見る", caption: "誕生日の月と日を選ぶ",
      act: async (p) => { const s = p.locator("select"); await s.nth(0).selectOption({ index: 4 }); await s.nth(1).selectOption({ index: 10 }); } },
    { page: "/seiza", target: "恋愛運ランキング", caption: "今日の星座ランキングを見る" },
    { page: "/seiza", target: "牡羊座", caption: "自分の星座をタップして詳しく見る" },
  ]},
  { slug: "column", steps: [
    { page: "/column", target: "季節のコラム", caption: "気になる記事を選ぶ" },
    { page: "/column", target: "コラムを読む", caption: "「コラムを読む」をタップ" },
    { page: "/column", target: "バレンタイン", caption: "記事を読んで、関連記事もチェック",
      act: async (p) => { await p.getByRole("link", { name: /コラムを読む/ }).first().click(); await p.waitForTimeout(1000); },
      targetAfter: "バレンタイン告白の伝え方" },
  ]},
  { slug: "ema", steps: [
    { page: "/ema", target: "例：気になる人と", caption: "願いごとを書く",
      act: async (p) => { await p.locator("textarea").fill("気になる人と、もっと自然に話せますように"); } },
    { page: "/ema", target: "絵馬をかける", caption: "デザインを選んで投稿する",
      act: async (p) => { await p.locator("textarea").fill("気になる人と、もっと自然に話せますように"); } },
    { page: "/ema", target: "飾られた絵馬", caption: "確認のあと絵馬に飾られます" },
  ]},
  { slug: "collection-history", steps: [
    { page: "/collection", target: "届いた恋文", caption: "集めた言葉を図鑑で見る" },
    { page: "/collection", target: "大吉", caption: "運勢でしぼって振り返る" },
    { page: "/collection", target: "バッジ", caption: "毎日ひいてコレクションを増やす" },
  ]},
  { slug: "tools", steps: [
    { page: "/tools", target: "今日引く恋みくじ", caption: "ツール一覧を開く" },
    { page: "/tools", target: "ふたり相性みくじ", caption: "使いたい占い・診断を選ぶ" },
    { page: "/tools", target: "恋愛タロット", caption: "気分に合わせて楽しむ" },
  ]},
];

// Inject highlight ring + big arrow + number circle + caption banner,
// pointing at the first visible element containing `target` text.
async function annotate(page, target, num, caption, desktop) {
  const ok = await page.evaluate(({ target, num, caption, desktop }) => {
    const els = [...document.querySelectorAll("a,button,input,select,textarea,h1,h2,h3,li,p,span,div")];
    const visible = els.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8 || r.width > innerWidth) return false;
      // Never point inside the guide section itself.
      const sec = el.closest("section");
      if (sec && /で使い方/.test(sec.querySelector("h2")?.textContent || "")) return false;
      const t = (el.innerText || el.placeholder || el.value || el.getAttribute("aria-label") || "").trim();
      return t.includes(target);
    });
    if (!visible.length) return false;
    // Prefer the actual control (link/button/field), then smallest match.
    const interactive = visible.filter((el) => /^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName));
    const pool = interactive.length ? interactive : visible;
    pool.sort((a, b) => {
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return ra.width * ra.height - rb.width * rb.height;
    });
    const el = pool[0];
    const r0 = el.getBoundingClientRect();
    scrollTo(0, r0.top + scrollY - innerHeight * 0.34);
    const r = el.getBoundingClientRect();
    const pad = 8;
    const ring = document.createElement("div");
    ring.style.cssText = `position:fixed;z-index:99998;left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px;border:5px solid #e11d63;border-radius:16px;box-shadow:0 0 0 3px #fff,0 6px 24px rgba(0,0,0,.35);pointer-events:none`;
    document.body.appendChild(ring);
    // Arrow from the side with more room, ending at the ring edge.
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const fromLeft = cx > innerWidth * 0.42;
    const bs0 = desktop ? 64 : 56;
    const sx = fromLeft
      ? Math.max(bs0 / 2 + 8, r.left - (desktop ? 190 : 120))
      : Math.min(innerWidth - bs0 / 2 - 8, r.right + (desktop ? 190 : 120));
    const sy = Math.max(bs0 / 2 + 10, cy - (desktop ? 130 : 110));
    const ex = fromLeft ? r.left - pad - 6 : r.right + pad + 6;
    const ey = cy;
    const ang = Math.atan2(ey - sy, ex - sx);
    const ah = desktop ? 34 : 28; // arrowhead length
    const p1 = [ex - ah * Math.cos(ang - 0.45), ey - ah * Math.sin(ang - 0.45)];
    const p2 = [ex - ah * Math.cos(ang + 0.45), ey - ah * Math.sin(ang + 0.45)];
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("style", "position:fixed;inset:0;width:100%;height:100%;z-index:99999;pointer-events:none");
    svg.innerHTML =
      `<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="#fff" stroke-width="${desktop ? 20 : 16}" stroke-linecap="round"/>` +
      `<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="#e11d63" stroke-width="${desktop ? 12 : 9}" stroke-linecap="round"/>` +
      `<polygon points="${ex},${ey} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}" fill="#e11d63" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`;
    document.body.appendChild(svg);
    // Number circle at the arrow tail.
    const badge = document.createElement("div");
    const bs = desktop ? 64 : 56;
    badge.textContent = String(num);
    badge.style.cssText = `position:fixed;z-index:100000;left:${sx - bs / 2}px;top:${sy - bs / 2}px;width:${bs}px;height:${bs}px;border-radius:50%;background:#590d22;color:#fff;border:4px solid #fff;box-shadow:0 6px 20px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font:800 ${desktop ? 32 : 28}px sans-serif;pointer-events:none`;
    document.body.appendChild(badge);
    // Caption banner, big readable text.
    const cap = document.createElement("div");
    cap.textContent = `${num}. ${caption}`;
    cap.style.cssText = `position:fixed;z-index:100000;left:12px;right:12px;bottom:${desktop ? 18 : 88}px;background:#590d22;color:#fff;border:3px solid #d4af37;border-radius:16px;padding:${desktop ? "16px 24px" : "14px 18px"};font:800 ${desktop ? 30 : 23}px/1.35 sans-serif;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.45);pointer-events:none`;
    document.body.appendChild(cap);
    return true;
  }, { target, num, caption, desktop });
  return ok;
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const cuts = [
  { name: "mobile", viewport: { width: 390, height: 760 }, dsf: 2, suffix: "" },
  { name: "desktop", viewport: { width: 1280, height: 800 }, dsf: 1, suffix: "-desktop" },
];
let failed = 0;
for (const cut of cuts) {
  const ctx = await browser.newContext({ baseURL: base, viewport: cut.viewport, deviceScaleFactor: cut.dsf, colorScheme: "light" });
  await ctx.addInitScript(() => { try { localStorage.setItem("koikoto:consent:v1", "declined"); } catch {} });
  const page = await ctx.newPage();
  for (const guide of GUIDES) {
    if (only.length && !only.includes(guide.slug)) continue;
    for (const [i, step] of guide.steps.entries()) {
      await page.goto(step.page);
      await page.waitForTimeout(900);
      if (step.act) { try { await step.act(page); } catch (e) { console.log(`act fail ${guide.slug}-${i + 1}: ${e.message.split("\n")[0]}`); } }
      await page.waitForTimeout(400);
      const target = step.targetAfter || step.target;
      let ok = await annotate(page, target, i + 1, step.caption, cut.name === "desktop");
      if (!ok && step.targetAlt) ok = await annotate(page, step.targetAlt, i + 1, step.caption, cut.name === "desktop");
      if (!ok) { console.log(`MISS ${cut.name} ${guide.slug}-${i + 1} target="${target}"`); failed++; continue; }
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${OUT}/${guide.slug}-${i + 1}${cut.suffix}.webp`, type: "webp", quality: 80 });
      console.log(`${cut.name} ${guide.slug}-${i + 1}`);
    }
  }
  await ctx.close();
}
await browser.close();
console.log(failed ? `FAILED ${failed}` : "ALL OK");
process.exit(failed ? 1 : 0);
