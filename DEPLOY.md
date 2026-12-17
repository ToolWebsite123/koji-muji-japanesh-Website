# Deploy guide — 恋ことみくじ (Cloudflare free plan, $0)

## Current state (2026-12-17)

- The site is **already live** at the test address
  https://koji-muji-japanesh-website.counternumber139.workers.dev
- GitHub `main` is connected to Cloudflare Workers Builds:
  **every push to `main` deploys the live site automatically.**
  Never push without the owner's clear "go".
- The real domain `koimikujido.com` is **not connected yet** — the owner
  connects it last, at launch. Until then `SITE_URL` in `lib/site-url.ts`
  already points at `https://koimikujido.com`, so canonical/sitemap URLs
  name the future domain while the site answers on workers.dev.
- No user login is ever added. `/admin` is owner-only, behind
  Cloudflare Access.
- Still to verify once the owner connects Cloudflare access for checking:
  Worker secrets (`COOKIE_SECRET`, `TURNSTILE_SECRET`, `ACCESS_TEAM_DOMAIN`,
  `ACCESS_AUD`), real Turnstile keys (not test keys), the Access policy on
  `/admin` + `/api/admin`, and what data the production D1 already holds.
  The code fails closed without them (draws/admin/posts refuse), and the
  live site works, but none of this has been confirmed in the dashboard yet.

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

- [ ] Cloudflare dashboard → Add a domain → `koimikujido.com` → **Free** plan.
- [ ] At the domain registrar, replace the nameservers with the two that
      Cloudflare shows. Wait for "Active".
- [ ] `SITE_URL` in `lib/site-url.ts` is the only place with the address.
      Check that it is right.
- [ ] Add to `defineWorker({ ... })` in `cloudflare.config.ts`:
      `domains: ["koimikujido.com"], workersDev: false, previewUrls: false`
      (the last two close the extra `*.workers.dev` addresses).
- [ ] Push only after the owner's clear "go" — the push is the deploy.

## Turnstile (bot check on /voice, /post and /contact)

- [ ] Dashboard → Turnstile → Add widget → hostnames `koimikujido.com` and
      the workers.dev address while it is in use, mode Managed.
- [ ] Site key (public): set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in
      `.env.production.local` before the build. Without it the public test
      site key is used and the forms quietly stop working in production.
- [ ] Secret key: `TURNSTILE_SECRET` Worker secret (below).
      Never use the test keys (`1x000…`) in production — the server refuses
      the test secret outside localhost, so posts fail closed.

## Cloudflare Access (only the owner can open /admin)

- [ ] Zero Trust → Access → Applications → Self-hosted. Add both paths:
      `koimikujido.com/admin*` and `koimikujido.com/api/admin*`
      (and the workers.dev equivalents while that address is in use).
- [ ] Policy: Allow → Emails → only the owner's own address.
- [ ] Note the team domain (`xxx.cloudflareaccess.com`) and the
      application's AUD tag for the Worker secrets below.
      The Worker also verifies the Access JWT itself; without the secrets
      `/admin` stays closed.

## Secrets (never in git, never in chat)

Create them in the dashboard (Worker → Settings → Variables and Secrets).
The owner enters the values there directly.

| Name | Value |
| --- | --- |
| `COOKIE_SECRET` | a long random string |
| `TURNSTILE_SECRET` | the real secret key from the Turnstile widget |
| `ACCESS_TEAM_DOMAIN` | `xxx.cloudflareaccess.com` |
| `ACCESS_AUD` | the AUD tag from the Access application |

Optional: `NEXT_PUBLIC_GA_ID` in `.env.production.local` (Google Analytics,
loads only after consent; empty is fine).

## After the domain is connected

- [ ] `/`, `/draw`, a result page, `/voice`, `/post`, `/contact` open
      without errors on `koimikujido.com`.
- [ ] `/admin` in a private window shows the Access login, not the admin page.
- [ ] Send one real message through each form; then approve or delete it
      in `/admin` (contact messages are in the お問い合わせ tab).
- [ ] https://pagespeed.web.dev (mobile) for `/`, `/draw`, a result page
      and `/voice`: this is the real performance score. Local measurement
      was not reliable.
- [ ] Confirm the workers.dev address no longer answers
      (`workersDev: false` above) so only the real domain is indexed.
