# PROGRESS — 恋ことみくじ autonomous build

If context is lost, continue from the first unchecked task below.
Rules: no deploy, no push, no paid services, no secrets in git, SEO skipped (done later).
Checks per task: `npm run check` (typecheck + lint + unit), `npm run test:e2e`, dev server at 375px + dark mode.

## Owner decision (2026-12-08): NO login, NO locked content
- No login of any kind: no /login, /me, Auth.js, LINE/Google/Apple sign-in, accounts or sessions. G2 is dropped.
- Nothing is gated: every fortune, page and feature is free for everyone. 図鑑 shows unseen fortunes as 「まだ出会っていない」, never behind login, payment or ads.
- Everything is device-based (localStorage + anonymous signed device key `kk_uid`): history, 図鑑, 恋日記, likes, みんなの声ボード.
- Backup code (8 chars, 30 days, no account) stays.
- /admin is the only protected page, for the owner only, protected by Cloudflare Access (free) — not by a user login system.

## Keys / placeholders the owner must supply
- [ ] GA4 measurement ID (currently placeholder)
- [ ] Cloudflare Access policy for `/admin` (owner's email) — set up in the Cloudflare dashboard (G3)
- [ ] Turnstile site + secret key (G3, contact) — Cloudflare test keys used locally
- [ ] `COOKIE_SECRET` as a Cloudflare Worker secret
- [ ] VAPID keys for Web Push (A4) — generated locally for dev only
- [ ] Operator name in `lib/site.ts` (`OPERATOR.name`, placeholder)

## Owner's final step list (2026-12-08) — CURRENT PLAN
Replaces the remaining Phase 2/3 items below (G3, G8, G9, G11, A2–A7 not in this list are deferred).
Per step: unit + E2E green, browser check 375px + desktop, light + dark, no console errors, then commit.
SITE_URL = https://koimikujido.com, defined only in `lib/site-url.ts`.
- [x] 1. この言葉の意味 on every result (open by default, foldable, fallback text)
- [x] 2. /admin moderation (posts + voices; approve/reject/status/reply/reports). Dev: localhost only. Prod: Cloudflare Access
- [x] 3. /voice みんなの声ボード
- [x] 4. /post みんなの恋の声 (+ self-harm care)
- [x] 5. /aisho ふたり相性みくじ
- [x] 6. /signs 脈ありサイン check (no server)
- [x] 7. 大凶 care + おまもりの言葉
- [x] 8. 300+ fortunes, balanced, each with 解説 + 次の一歩, data test
- [x] 9. /words 恋の言葉辞典
- [x] 10. /about-mikuji trust page
- [x] 11. Japanese 404 + error pages
- [x] 12. Nav, privacy policy, terms updated for new features
- [x] 13. Full final check (pages, links, a11y, Lighthouse >= 90 mobile, forms, 4:00 reset, free limits)
- [ ] 14. SEO (titles, OG, sitemap, robots, canonical with SITE_URL, JSON-LD, lang)
- [ ] 15. DEPLOY.md only (no deploy until owner says "go")

## Step 0 — Setup
- [x] Git repo exists (commits since initial baseline)
- [x] Lint: oxlint (`npm run lint`). typescript-eslint does not support TypeScript 7, so oxlint is used.
- [x] `npm run check` = typecheck + lint + unit tests
- [x] PROGRESS.md created

## Step 1 — Phase 1 leftovers
- [x] Relation tag in `selectFortune` + unit test (`lib/draw.ts`, `lib/draw.test.ts`)
- [x] Playwright E2E: reactions, LINE/X share links, story + wallpaper download (`e2e/result-actions.spec.ts`, 2 passed)
- [x] GA4 events (Section 16): draw_start, form_submit, draw_complete, reaction, share_click, wallpaper_download, kaisetsu_open, ad_consent
- [ ] GA4 `ugc_submit` (wired in G3). `login` event removed (no login).

## Step 2 — Phase 2
- [x] G1 user_key cookie + unique (user_key, draw_date) in D1 + live counter cache
- [x] G4 図鑑 `/collection`
- [x] G5 streak (+ monthly freeze) and badges
- [x] G6 恋日記 `/diary` (note + mood, monthly graph)
- [x] G7 PWA manifest + service worker + `/offline`
- [x] ~~G2 login~~ — DROPPED by owner decision (no login). Code removed, see Log.
- [ ] G3 UGC: `/post`, auto moderation, report button, `/admin` approval (Cloudflare Access), creator dashboard per device (anonymous key, no account), `/words`
- [ ] G8 ふたりみくじ (24 h link)
- [ ] G9 wallpaper editor (5 backgrounds, 3 fonts, colors, iPhone/Android sizes)
- [ ] G11 seasonal events `/event/[name]`

## Step 3 — Phase 3
- [ ] A2 次の一歩 cards (random + 他のヒント)
- [ ] A4 Web Push opt-in (no pushes after 22:00 JST)
- [ ] A5 print kit `/print` with QR
- [ ] A6 admin analytics (per-fortune draws, ❤️ rate) + simple A/B
- [ ] A7 personalization from ❤️ tags

## Step 4 — Content
- [ ] kaisetsu for every fortune
- [ ] new fortunes in batches of 50 up to 300 (all `draft: true`)

## Log
- Step 0/1: lint set up (some a11y rules off as false positives: `prefer-tag-over-role`, `label-has-associated-control` with nested text, `autocomplete-valid` for `nickname`). Fixed refs-in-render in ShareButtons/DrawAnimation, removed unused imports. typecheck OK, lint 0, unit 33/33, E2E 2/2.
- G1 plan: signed anonymous id cookie `kk_uid` (lib/user-key.ts, lib/viewer.ts), migration 0006 adds `draws.user_key` + UNIQUE(user_key, draw_date), /api/draw checks DB by user key, 30-day rule merges cookie + DB, owner check by user key (result page, reaction), GET /api/stats/today (60 s cache), privacy page updated.
- G1 done: unit 37/37 (user-key + pruneRecent merge tests), E2E 4/4 (new e2e/daily-limit.spec.ts: lost draw cookie -> same result, parallel requests -> one result, new user -> new draw, counter cache). Lazy schema adds the column on old DBs (verified locally). Checked /privacy and home at 375px dark, no console errors. Anonymous ids nulled after 90 days (random 2% cleanup). Note: a user who deletes all cookies can draw again (accepted: the site has no login).
- G4 plan: lib/progress.ts (local store `koikoto:progress:v1`: collected fortunes + draw days), SaveHistory records fid, history entries get optional `fid`, /collection page (catalog = id + 吉凶 + text hash only, so locked words stay hidden), filters, link from /history.
- G4 done: unit 45/45 (progress tests), E2E e2e/collection.spec.ts 2/2 (empty state, drawn card unlocked, old history matched by text hash, 大凶 filter count, history link). Checked at 375px dark: 1/44, filter, unlocked card. No console errors. Device only (no login, by owner decision).
- G5 plan: lib/streak.ts (applyFreeze, streakInfo, earnedBadges, 12 badges incl. 5 season badges), SaveHistory shows "N日つづけて" + new badges + freeze note on today's result, /collection gets streak card + badge grid (#badges).
- G5 done: unit 54/54 (9 streak tests: chain, freeze once per month, no freeze for 2+ missed days, badges), E2E e2e/streak.spec.ts 1/1 (missed yesterday -> freeze -> 3-day streak + 三日つづけて badge, not "new" again after reload, collection shows 2 earned). Checked 375px dark. Streak/badges are per device (no login).
- G6 plan: lib/diary.ts (local `koikoto:diary:v1`, 3 moods ◎○△, 60-char one-line note), DiaryNote form on owner result page, /diary page (month switcher, mood bars + mood calendar, list with delete), links from /history. Private: never sent to the server (device only, no login).
- G6 done: unit 59/59 (5 diary tests), E2E e2e/diary.spec.ts 1/1 (mood required, no /api request on save, persists, graph + list, month nav, delete). Checked 375px light + dark; changed もやもや color to muted-2 for dark-mode contrast. No console errors.
- G7 plan: icons from scripts/gen-icons.mjs (192/512/maskable/apple/favicon, committed), public/manifest.webmanifest (shortcuts), public/sw.js (pages network-first with offline copy, static cache-first, API never cached), scripts/sw-precache.mjs (postbuild: writes the ~30 built JS/CSS files + version into sw.js), components/ServiceWorker.tsx (production only), /offline page, InstallPrompt card on home (Android prompt / iPhone instructions, dismiss 30 days).
- G7 done: unit 59/59, E2E 10/10 incl. e2e/pwa.spec.ts (manifest + icons, offline: visited page opens, other page -> /offline, retry when online). Bug found and fixed: server sends `Vary: Origin`, so cached scripts did not match module requests -> `ignoreVary`. Checked /offline at 375px dark, SW active. Note: if deploy does not use `npm run build`, run it first so postbuild fills the precache list (SW still works without it, just less offline).
- No-login change: G2 work (never committed) removed: Auth.js + D1 adapter packages, /login, /me, /api/auth, /api/me, dev login, sync code, migration 0007, AUTH_* env vars and bindings, header マイページ link, GA4 `login` event, "u:" login keys in lib/user-key.ts, /login in sw.js. Local D1: dropped accounts/sessions/users/verification_tokens/user_data and cleared 1 test draw keyed to a login id. 図鑑: lock icon and 「鍵がかかったまま」 replaced by 「？」+「まだ出会っていない」. /history title already 「恋みくじの履歴」.
- Step 1: KaisetsuBox opens by default (foldable, kaisetsu_open tracked on manual open), general fallback text if a fortune lacks kaisetsu (none do: 44/44). Added lib/site-url.ts (SITE_URL). Unit 59/59, E2E 13/13 (result-actions updated). Checked result page 375px light + 1280px dark, no console errors.
- Step 2 /admin: migration 0007_ugc (voices, voice_likes, posts, post_likes, reports; mirrored in lib/db.ts lazy schema). lib/admin-access.ts: localhost allowed in dev; otherwise needs a valid Cloudflare Access JWT (`Cf-Access-Jwt-Assertion`, RS256, aud + iss + exp checked against ACCESS_TEAM_DOMAIN / ACCESS_AUD secrets). /admin page (noindex, not linked, 404 when not allowed): voice/post tabs, views 確認待ち/報告あり/非表示/公開中/見送り, approve/reject/back to pending, hide/unhide, clear reports, voice status select, short public reply (max 120). POST /api/admin/update (admin + same origin only). Unit 62/62 (+3 access tests), E2E 16/16 (new e2e/admin.spec.ts: opens on localhost + noindex, cross-site 403, bad action 400, missing id 404, not linked). Checked /admin 375px light + 1280px dark, no console errors. Item cards checked again in Step 3 with real voices.
- Step 3 /voice みんなの声ボード: 4 categories, title 30 / body 200 / nickname optional (ひみつ). lib/ugc-check.ts blocks URLs, emails, phone numbers (10+ digits), LINE/SNS ids and "contact swap" phrases, NG words (lib/ng-words.ts `hasNgWord`, short hiragana words that appear in normal sentences only count as whole nicknames). Self-harm words -> support message with free help lines (components/CareNote.tsx, also used by /contact). Turnstile (components/Turnstile.tsx, lib/turnstile.ts: test keys by default, real keys at deploy; server fails closed without a secret). 3 posts per device per fortune day (04:00 JST). All posts pending until approved in /admin; sender sees own 確認中 items. 「わたしも欲しい」 one per device, tap again to undo (/api/voice/like). 人気順/新着順 + category filter. Status tags 受付中/検討中/開発中/完成 + 「みんなの声で生まれた機能」 (stage 完成). Owner reply shown as 運営より. Report (/api/report, 4 reasons, one per device, auto-hide at 3). Similar-ideas hint while typing (lib/similar.ts, 2-char overlap, no AI). No comments, no DMs. Tables from migration 0007.
  Tested: unit 73/73 (ugc-check 6, similar 2, turnstile 3), E2E 18/18 (new e2e/voice.spec.ts: bad input errors, post -> pending -> admin approve -> public, like/undo/persist, category filter, similar hint, 完成 + reply section, 3 reports from 3 devices -> hidden + admin 報告3; Turnstile required, 4th post -> 429, other origin 403, distress -> help lines). Browser: real Turnstile test widget works end to end (post -> admin approve -> listed), 375px light + 1280px dark, no console errors, no horizontal scroll.
- Step 4 /post みんなの恋の声: anonymous stories (10–200 chars, nickname optional), same safety checks, Turnstile, 3 per device per day and owner approval as /voice. 「わかる」 like (one per device, undo; shared toggleLike in lib/ugc-server.ts) and report button. Serious distress (needsCare): stored hidden with care = 1, never public (public query filters care = 0, admin cannot approve it, API refuses with 404), the writer sees a gentle message + help lines (よりそいホットライン 0120-279-338, いのちの電話 0120-783-556, 24時間子供SOSダイヤル 0120-0-78310, こころの健康相談統一ダイヤル 0570-064-556, まもろうよこころ). Sort 新着順 / 「わかる」が多い順.
  Tested: unit 73/73, E2E 20/20 (new e2e/post.spec.ts: phone number blocked, pending -> approve -> public, わかる/undo, report; distress -> help lines with tel links, 要配慮 in admin, approve refused). Browser: 375px light + 1280px dark incl. care message, no console errors, no horizontal scroll.
- Step 5 /aisho ふたり相性みくじ: fully in the browser, names only in localStorage `koikoto:aisho:v1` (never sent; 「名前を消す」 removes them). Result = hash(fortune day + pair) so the same pair (any order, カタカナ/ひらがな, 全角/半角) gets the same result all day = one per day per pair, changes at 04:00 JST. 15 original results, 5 ranks 大吉/中吉/吉/小吉/末吉 (no 凶), each with 3 lines + 解説 + 次の一歩 (lib/aisho.ts). Share image 1080×1920 (lib/aisho-image.ts), names in the image only if the user ticks the box. ImagePreview moved to components/ImagePreview.tsx (shared with result page). GA4 event aisho_complete (rank only).
  Tested: unit 76/76 (aisho data fields/unique, same pair same result, spread over days), E2E 21/21 (new e2e/aisho.spec.ts: empty-name error, result + 解説 + 次の一歩, image preview, remembered names, swapped order same result, forget names, no request contains the names). One run had streak.spec time out while the 4173 preview ran at the same time; passed alone. Browser: 375px light + 1280px dark, image preview checked, no console errors.
- Step 6 /signs 脈ありサインチェック: 10 original yes/no questions one at a time (progress bar, back button, focus moves to each new question), 4 gentle results (0–2 / 3–5 / 6–8 / 9–10 yes) each with 3 pieces of advice, never a verdict. Runs only in the browser: no request, nothing saved (lib/signs.ts).
  Also: /aisho share image now balances 2-line wraps (no lonely last character). PWA offline E2E made stable (waits until the page copy is in the cache before going offline; it failed once in a full run).
  Tested: unit 78/78 (questions unique, every score maps to a result), E2E 22/22 (new e2e/signs.spec.ts: back button, 7 yes -> いい空気が育っています, no network requests, retry). Browser: 375px light question screen + 1280px dark result, no console errors.
- Step 7 大凶 care: every 大凶 result shows 「大凶は、ここから上がっていくしるし」 (kind note: 大凶 ≠ something bad will happen) and one 「おまもりの言葉」 in an お守り-shaped card (12 original lines in lib/omamori.ts, same words for the same result page). Also: headings and quotes use `text-wrap: balance` site-wide (no lonely last character on phones).
  Tested: unit 80/80 (12 unique words, stable per slug, all used), E2E 23/23 (new e2e/daikyo-care.spec.ts draws as new devices until a 大凶 appears, checks note + words, same words after reload, nothing on 大吉). Browser: 大凶 result 375px light + 1280px dark, no console errors.
- Step 8 fortunes 44 -> 305 (all original, all `draft: true` until a native check): every one of the 17 love statuses has 8 大吉 + 7 大凶; for everyone: 21 大吉, 17 大凶, 12 大大吉. Every fortune has 3 lines (max 12 chars), 解説 (2–3 sentences), new field `next_step` 次の一歩 (shown as its own card on the result page, above ラッキーアクション), action_tip, lucky color/time. The first 44 got 次の一歩 too (rewritten where it repeated the lucky action).
  Tested: unit 84/84 (new lib/fortunes.test.ts: ≥300, every field, no duplicate ids / words / 解説 / 次の一歩, balance per status and for everyone, all 4 status groups; draw tests now built from the data instead of fixed ids), E2E 23/23 (daikyo-care also checks 解説 + 次の一歩). Playwright expect timeout raised to 10 s (one flaky collection run under load). Browser: result 375px light (次の一歩 card), 図鑑 1280px dark shows 1/305, no console errors.
- Step 9 /words 恋の言葉辞典: 33 original entries in 4 categories (気持ち / 恋の状況 / 連絡・SNS / おみくじ・暦), each with 読み, meaning and a small 「ヒント」, some link to /draw, /signs, /aisho, /calendar, /about-mikuji. Search box (ひらがな/カタカナ both match, also searches meanings), category buttons (aria-pressed), word count, each word has its own #id anchor. Static data in lib/words.ts, no server.
  Tested: unit 86/86 (ids/words unique, fields, every category used, links are internal), E2E 24/24 (new e2e/words.spec.ts: search カタカナ->ひらがな, category filter, empty result text, anchor). Browser: 375px light (no horizontal scroll) + 1280px dark (#taian), no console errors.
- Step 10 /about-mikuji 恋ことみくじのしくみ: how a result is chosen (乱数 -> 大吉/大凶, then a message that fits the love status, no repeat within 30 days, 1 per day, reset 4:00 JST), 大安 rule (大吉 80%, 大大吉 2% only on 大安 + event days, max 3 per day site-wide), 大凶 meaning, all free (no login, no paid plan, nothing locked), no AI, no scams/selling/DMs, how data is handled (device-only items, anonymous kk_uid, posts reviewed, auto-hide at 3 reports, Turnstile, analytics only with consent). Numbers are imported from lib/draw.ts and lib/ugc.ts so the page cannot drift from the code. Linked from the footer and from /words.
  Tested: unit 86/86, E2E 25/25 (new e2e/about-mikuji.spec.ts: footer link, all sections, real numbers, canonical, /words link). Browser: 375px light (no horizontal scroll) + 1280px dark, no console errors.
- Step 11 404 + error pages: shared components/ErrorScreen.tsx (big mark, heading, kind text, トップへ戻る, 「こちらもどうぞ」 links to /draw, /calendar, /words, /faq). app/not-found.tsx (404, noindex, header/footer/nav stay), app/error.tsx (「ごめんね」 + もう一度ためす = reset, tells the user today's result is safe, logs only the digest), app/global-error.tsx (own html/body fallback if the root layout fails). Unknown /result/<slug> now has the 404 title instead of 「恋みくじの結果」.
  Tested: unit 86/86, E2E 27/27 (new e2e/errors.spec.ts: unknown path + unknown result -> status 404, Japanese heading/title, noindex, 4 help links, back to top). Error page checked with a temporary throwing page (status 500, removed before commit). Browser: 375px light + 1280px dark for both, no horizontal scroll; text now balanced (no lonely last character).
- Step 12 nav + legal: new `featureNav` (相性みくじ, 脈ありサイン, 言葉辞典, 恋の声, 図鑑, 日記, 声ボード). Home gets 「ほかにも、こんな楽しみかた」 cards + link to /about-mikuji; footer gets a 「楽しむ」 group above 「サイト情報」 (which now starts with 恋ことみくじのしくみ). Bottom nav stays 4 items.
  Privacy: device-only items listed (図鑑, 日記, 相性 names; サインの答え not saved), new (4) posts / likes / reports, new (5) Cloudflare Turnstile, retention rows (public posts while public, device link 90 days; rejected + care posts 30 days; likes/reports until the post is deleted), Cloudflare Access for the admin page, how to ask for a post to be deleted. Terms: new 第4条（投稿について） (review before publish, banned contents, auto-hide at 3 reports, license to show posts, 3 per day, Turnstile, no DMs), forbidden acts extended, articles renumbered to 第10条, 「すべての機能が無料」. External: Turnstile row; GA4 row lists the new events (no text/names sent). FAQ: +4 (AI?, posts reviewed?, delete my post, report).
  Code to make the policy true: lib/ugc.ts `ugcCleanupSql` + lib/ugc-server.ts `maybeCleanupUgc` (runs on ~2% of new posts): deletes rejected/care posts after 30 days, clears device_key after 90 days, removes likes/reports of deleted posts. SQL checked against the real migrations in an in-memory SQLite (approved kept, rejected/care deleted, orphans removed).
  Tested: unit 88/88 (+2 retention tests), E2E 29/29 (new e2e/nav-legal.spec.ts: home cards + footer links to all 7 features, all return 200; privacy/terms/external/FAQ content incl. FAQ JSON-LD). admin.spec locator scoped to main (footer now also links 恋の声). Browser: home cards + footer 375px light, privacy + terms 1280px dark, no horizontal scroll, no new console errors.
- Step 13 full final check:
  - New e2e/site-audit.spec.ts: 22 pages (all public pages + /admin + a 404) at 375px light and 1280px dark: html lang="ja", exactly one h1, no horizontal scroll, no console errors, axe-core WCAG 2.1 AA with no serious/critical problems; plus a crawl of every internal link on every page (all < 400). Found and fixed: calendar used role="grid" without rows (now role="group") and faint out-of-month numbers failed contrast (now empty spacers); consent banner used role="dialog" on <aside> (now <div>).
  - Forms: new e2e/contact.spec.ts (empty -> errors + focus, bad email, good send, distress -> help lines). Voice/post/aisho/signs/diary/draw already had good + bad input tests. Contact kind 「結果ページ・投稿・情報の削除や訂正」.
  - 4:00 reset: new lib/time.test.ts (03:59 vs 04:00 JST, month/year end, fortuneDayStartMs).
  - Free limits: migration 0008 (+ lazy schema) adds device_key indexes on voice_likes/post_likes (without them every /voice and /post view scanned all like rows = D1 read cost); similar-ideas list cached 60 s per isolate (cleared when the owner edits a voice). All list queries have LIMIT; all links prefetch={false}; static files do not count as Worker requests. Rough free capacity: ~4–6 Worker requests and ~3–5 D1 row writes per daily visitor -> roughly 15,000+ visitors/day before Workers (100k req) or D1 (100k writes) limits.
  - Lighthouse mobile (local preview, Lighthouse 12): accessibility 99, best practices 100, SEO 91–100 (/draw is noindex on purpose; canonical points to SITE_URL so localhost shows a canonical warning). Performance could NOT be verified here: this PC is too slow for Lighthouse (benchmarkIndex ~600–760; even an empty static English HTML page scores only 72, a plain Japanese page 67). With brotli like Cloudflare the home page scores 56 (4x CPU) / 69 (2x CPU), LCP 2.6–3.1 s; the remaining JS is the React/vinext framework itself. -> Must re-check with PageSpeed Insights on the real domain after deploy (listed in DEPLOY.md).
  Tested: unit 91/91, E2E 75/75. Browser: calendar 375px light + 1280px dark after the fix.
- Owner fix 1 (honest wording): no page says the messages were written by hand or without AI any more. One shared text (lib/message-origin.ts) on /about-mikuji, /about and /faq. 「運営者が一つずつ確認しています」 only appears when no fortune is `draft: true` (today all are drafts, so it is hidden). New `npm run fortunes:review` / `fortunes:approve`. A unit test scans app, components, lib, data and public for such claims.
- Owner fix 2 (test data): E2E runs on its own D1 in `.cloudflare/e2e-state`, emptied before every run (KOI_STATE_DIR, scripts/reset-e2e-state.mjs). Local dev DB: 67 voices, 27 posts, 6 contacts and their likes/reports from tests deleted (backup kept in .cloudflare, not in git); 1 post and 1 contact that look typed by the owner were kept. New DEPLOY.md with a "production DB starts empty" check. Admin E2E now waits for React before clicking (one run failed there).
- Owner fix 3 (balance): 大吉/中吉/小吉/吉/末吉/大凶 (+ 大大吉, rules unchanged). Normal day 25/20/18/17/13/7 %, 大安 80/7/4/4/3/2 %. One table in lib/draw.ts `KIKKYO_ODDS`, shown on /about-mikuji. One level list in lib/kikkyo.ts `KIKKYO_ORDER`, used by history counters, 図鑑 filters/counters, badges, share and OG images, /words (+4 entries), FAQ. Tests: odds add up to 100, owner's limits, exact odds, 20,000 real random draws, every status can get every level.
- Owner fix 4 (count): 305 -> 427 fortunes: 大大吉 12, 大吉 81, 中吉 76, 小吉 61, 吉 61, 末吉 76, 大凶 60. 76 softer 大吉 became 中吉, 76 milder 大凶 became 末吉, 122 new 吉/小吉. Every one of the 17 statuses has at least 3 of every level, plus 8+ per level for everyone. All still `draft: true` until the owner approves them.
- Owner fix 5 (navigation): 相性みくじ, 脈ありサイン and みんなの声 are in the header from 1024px; below that a 「メニュー」 button in the header (components/HeaderMenu.tsx, native <details>) opens them first, then 恋の声, 辞典, 図鑑, 日記, しくみ, FAQ. Closes with Escape, a tap outside, or after choosing a page. E2E: header links on a wide screen, phone menu incl. axe.
- Owner fix 6 (Turnstile): /contact had NO Turnstile before; now /voice, /post and /contact all have it. Wiring: page -> turnstileSiteKey() -> components/Turnstile.tsx (Cloudflare script gives a one-time token) -> token in the JSON -> API: sameOrigin + lib/turnstile.ts `checkTurnstile` -> Cloudflare siteverify with TURNSTILE_SECRET -> only then saved. Missing, empty or made-up token = 400, nothing saved. Dev uses Cloudflare's public test keys; the test secret is accepted only on localhost, so a production deploy with test keys refuses all posts. Privacy and external policy name the contact form. Checked with the real Cloudflare test widget in the browser on all three pages.
- Owner fix 7 (admin): /admin and /api/admin need a valid `Cf-Access-Jwt-Assertion` (signature RS256, audience, issuer, expiry checked on the server). The localhost exception now needs all three: localhost address, Access not configured, request not from Cloudflare (no CF-Ray). Tests: unit (localhost closed once Access is set, forged/missing token, spoofed email header, every /api/admin handler starts with the check) and E2E against the built Worker with `Host: koimikujido.com` (page 404, API 403, also with fake headers).
- Owner fix 8 (final check):
  - 375px: every page in light AND dark (plus 1280 dark), and a result page of every level, now part of e2e/site-audit.spec.ts (overflow, one h1, axe, console errors). Screenshots of all 23 pages in both themes looked at by eye.
  - Found there and fixed: between 0:00 and 4:00 JST the calendar was one day ahead of the home page and the draw; it now uses the same 4:00 day.
  - Fonts: only pieces whose characters are in the site's text, weight 500 dropped: fonts.css 478 -> 101 KB, 610 -> 208 files; loaded when the browser is idle. Rare kanji typed by visitors use the phone's own font.
  - Lighthouse mobile (this PC, brotli proxy, 2 runs per page, before -> after the font change): / 57–60 -> 58–64, /draw 67–69 -> 62–64, result 68–71 -> 56–66, /voice 66–67 -> 68 for PERFORMANCE: under 90, NOT solved, and the font change made no difference that can be told from noise (CPU 65–100% busy with other programs). Accessibility 100 and best practices 100 on all four. SEO: / 91, result 90, /voice 100, /draw 60 (noindex on purpose). Real performance must be measured with PageSpeed Insights after the deploy (DEPLOY.md step 9).
  Tested: unit 103/103; full E2E 103 of 104, the one failure (/privacy 375 dark) was ERR_NETWORK_CHANGED (the PC's network changed during the test); /privacy then passed 9/9 when repeated.
