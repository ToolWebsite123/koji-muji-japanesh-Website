# 恋ことみくじ

A free Japanese love-omikuji (恋みくじ) website. Every day (reset at 04:00 JST)
ことり, a small pink bird, brings one love letter with a 吉凶 level, a short
message, 解説 (what it means), 次の一歩 (a next step) and a lucky action.
Everything is free: no login, no accounts, nothing locked or paid.
Teen-safe, all fortune text and design are original.

Live test address: https://koji-muji-japanesh-website.counternumber139.workers.dev
The real domain `koimikujido-omikujido.com` is connected last, at launch (see DEPLOY.md).

## Stack

- Next.js App Router API, run by [vinext](https://www.npmjs.com/package/vinext)
  on Cloudflare Workers, TypeScript, Tailwind CSS v4
- Cloudflare D1 (free tier) for draws, backups, contacts and moderated posts
- Cloudflare Turnstile (bot check on /voice, /post, /contact) and
  code-protected owner-only /admin (ADMIN_SECRET) — free tier, no card
- `SITE_URL` lives in exactly one place: `lib/site-url.ts`
- Worker and bindings are configured in `cloudflare.config.ts`

## Commands (npm)

```bash
npm ci            # install dependencies
npm run dev       # local dev server (fonts + OG images are generated first)
npm run check     # typecheck + lint + unit tests (generates Cloudflare types first)
npm run test:e2e  # Playwright E2E (own test database, emptied before each run)
npm run build     # build the Worker output
npm run start     # preview the built Worker locally
```

Useful extras:

```bash
npm run fortunes:review          # list fortunes still marked draft:true
npm run fortunes:approve -- all  # approve reviewed fortunes (owner only)
npm run contacts                 # read contact messages from the LOCAL database
```

Fonts: `scripts/copy-fonts.mjs` re-subsets each font piece to the glyphs the
site's text uses when python3 with fontTools + brotli is available
(`pip install fonttools brotli`). Without it the build still works and copies
the original, larger @fontsource pieces instead.

Deploying: pushing to `main` on GitHub deploys the live site automatically
(Cloudflare Workers Builds). Never push without the owner's clear "go".
See `DEPLOY.md` for the launch checklist and `PROGRESS.md` for the build log.

## Structure

- `app/` — pages (App Router) and API routes under `app/api/`
- `components/` — shared UI (header, footer, ことり mascot, letter animation…)
- `lib/` — logic: draw odds/selection, D1 access, cookies, UGC safety, SEO…
  Unit tests live next to the code as `lib/*.test.ts`
- `data/` — `fortunes.json` (427 fortunes), `season-fortunes.json`, `next-steps.json`
- `migrations/` — D1 schema (also mirrored in `lib/db.ts`, applied automatically)
- `e2e/` — Playwright specs
- `scripts/` — fonts, icons, OG images, fortune review, service-worker precache
- `public/` — manifest, service worker, icons, favicon

## Rules this project follows

1. No login, no user accounts, nothing locked or paid — everything is free.
2. $0 budget: Cloudflare free tier only (Workers, D1, Turnstile). No Zero Trust.
   No AI APIs, no paid services.
3. Never push or deploy without the owner's clear "go" (push = live deploy).
   Secrets never go in git and are never asked for in chat.
4. All fortune text and design are original; nothing is copied from competitors.
5. No fake reviews, star ratings or testimonials. Love-related and teen-safe.
6. User-facing text is natural Japanese; code and comments are English.
7. Light and dark themes both work (the site opens in dark);
   main colors are wine `#590d22` + gold.
8. Animations use only transform/opacity and stop with `prefers-reduced-motion`.
9. After every change: `npm run check`, check 375px + desktop in light + dark,
   update `PROGRESS.md`, then a local commit only (no push).
   Ask before running the full E2E suite; targeted specs use `--workers=1`.
