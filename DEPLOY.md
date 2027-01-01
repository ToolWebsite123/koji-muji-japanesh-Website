# Deploy guide — 恋ことみくじ (Cloudflare free plan, $0)

## Current state (2026-12-17)

- The site is **already live** at the test address
  https://koji-muji-japanesh-website.counternumber139.workers.dev
- GitHub `main` is connected to Cloudflare Workers Builds:
  **every push to `main` deploys the live site automatically.**
  Never push without the owner's clear "go".
- The real domain `koimikujido-omikujido.com` is **not connected yet** — the owner
  connects it last, at launch. Until then `SITE_URL` in `lib/site-url.ts`
  already points at `https://koimikujido-omikujido.com`, so canonical/sitemap URLs
  name the future domain while the site answers on workers.dev.
- No user login is ever added. `/admin` is the owner's single door,
  protected in code by the `ADMIN_SECRET` Worker secret (no Cloudflare
  Access / Zero Trust — its free plan asks for a card).
- Dashboard-verified 2026-12-17: Worker live from GitHub `main`,
  `COOKIE_SECRET` / `TURNSTILE_SECRET` present, Turnstile widget on the
  workers.dev hostname, D1 `koikoto-db` present, domain not in the account.
  `ADMIN_SECRET` still has to be set by the owner (below); until then
  login never succeeds and the admin fails closed. The old `ACCESS_*`
  secrets are no longer used and can be deleted. See ADMIN.md.

## Before launch (owner decisions, in order)

- [ ] Read the fortunes: `npm run fortunes:review` writes `fortunes-review.md`.
      Approve with `npm run fortunes:approve -- f001 f002` (or `-- all`).
      All 427 fortunes (+ 20 season fortunes) are still `draft: true`.
      While any fortune is a draft, the site does not claim that the
      operator checked every message.
- [ ] Fill in the operator name and contact details on the legal pages
      (`lib/site.ts`), and bring the legal text up to date with new pages.
- [ ] `npm run check` passes; full E2E (`npx playwright test`) passes
      (ask the owner first — it takes ~25 minutes).
- [ ] Decide about the production D1: because the site is already live,
      check what the live database holds first. If it holds only test data,
      clear it; if it holds real draws/posts, keep it as production.
      Never upload anything from `.cloudflare/` (local/test databases).

## Domain (LAST step, only on the owner's "go")

- [ ] Cloudflare dashboard → Add a domain → `koimikujido-omikujido.com` → **Free** plan.
- [ ] At the domain registrar, replace the nameservers with the two that
      Cloudflare shows. Wait for "Active".
- [ ] `SITE_URL` in `lib/site-url.ts` is the only place with the address.
      Check that it is right.
- [ ] Add to `defineWorker({ ... })` in `cloudflare.config.ts`:
      `domains: ["koimikujido-omikujido.com"], workersDev: false, previewUrls: false`
      (the last two close the extra `*.workers.dev` addresses).
- [ ] Push only after the owner's clear "go" — the push is the deploy.

## Turnstile (bot check on /voice, /post and /contact)

- [ ] Dashboard → Turnstile → Add widget → hostnames `koimikujido-omikujido.com` and
      the workers.dev address while it is in use, mode Managed.
- [ ] Site key (public): set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in
      `.env.production.local` before the build. Without it the public test
      site key is used and the forms quietly stop working in production.
- [ ] Secret key: `TURNSTILE_SECRET` Worker secret (below).
      Never use the test keys (`1x000…`) in production — the server refuses
      the test secret outside localhost, so posts fail closed.

## Admin door (`/admin`, owner only, no card, no Zero Trust)

- [ ] Set `ADMIN_SECRET` as a Worker secret (below): one long random
      string the owner chooses and enters in the dashboard directly.
      Never put the value in git or chat.
- [ ] Open `/admin/login`, enter the password once; a signed session
      cookie (HttpOnly, Secure, SameSite=Strict, 7 days) keeps the door
      open. ログアウト closes it. Without a session `/admin` and
      `/api/admin/*` answer a plain 404. Five wrong tries per IP within
      15 minutes block that IP for 15 minutes (ADMIN.md).
- [ ] `/api/admin/update` needs the same session plus same-origin.
- [ ] Delete the old `ACCESS_TEAM_DOMAIN` / `ACCESS_AUD` secrets if they
      are still on the Worker — the code no longer reads them.
- Local E2E: `.dev.vars` needs `COOKIE_SECRET` and
  `ADMIN_SECRET=local-e2e-admin-secret` (dummy values only).

## Secrets (never in git, never in chat)

Create them in the dashboard (Worker → Settings → Variables and Secrets).
The owner enters the values there directly.

| Name | Value |
| --- | --- |
| `COOKIE_SECRET` | a long random string |
| `TURNSTILE_SECRET` | the real secret key from the Turnstile widget |
| `ADMIN_SECRET` | one long random string (the owner types it on /admin/login) |

Optional: `NEXT_PUBLIC_GA_ID` in `.env.production.local` (Google Analytics,
loads only after consent; empty is fine).

## After the domain is connected

- [ ] `/`, `/draw`, a result page, `/voice`, `/post`, `/contact` open
      without errors on `koimikujido-omikujido.com`.
- [ ] `/admin` in a private window is a plain 404; `/admin/login` shows only the password box.
- [ ] Send one real message through each form; then approve or delete it
      in `/admin` (contact messages are in the お問い合わせ tab).
- [ ] https://pagespeed.web.dev (mobile) for `/`, `/draw`, a result page
      and `/voice`: this is the real performance score. Local measurement
      was not reliable.
- [ ] Confirm the workers.dev address no longer answers
      (`workersDev: false` above) so only the real domain is indexed.
