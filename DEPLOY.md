# Deploy guide — 恋ことみくじ (Cloudflare free plan, $0)

**Nothing has been deployed. Do not start step 8 before the owner says "go".**
The commands were checked against the `--help` of the installed tools, but never run against a real account.
Run them in this folder. `DB_ID` means the database id from step 3.

## 1. Before anything
- [ ] Read the fortunes: `npm run fortunes:review` writes `fortunes-review.md`. Approve with
      `npm run fortunes:approve -- f001 f002` (or `-- all`). While any fortune is still a draft, the site does not
      claim that the operator checked every message.
- [ ] Fill in the operator name and contact details on the legal pages.
- [ ] `npm run check` and `npx playwright test` pass.

## 2. Domain
- [ ] Cloudflare dashboard → Add a domain → `koimikujido.com` → **Free** plan.
- [ ] At the domain registrar, replace the nameservers with the two that Cloudflare shows. Wait for "Active".
- [ ] `SITE_URL` in `lib/site-url.ts` is the only place with the address. Check that it is right.
- [ ] Add to `defineWorker({ ... })` in `cloudflare.config.ts`:
      `domains: ["koimikujido.com"], workersDev: false, previewUrls: false`
      (the last two close the extra `*.workers.dev` addresses).

## 3. Database (D1)
```powershell
npx cf auth login
```
```powershell
npx cf d1 create --name koikoto-db --primary-location-hint apac
```
- [ ] Copy the id into `cloudflare.config.ts`: `bindings.d1({ name: "koikoto-db", id: "DB_ID" })`.
```powershell
npx cf d1 migrations apply DB_ID
```
- [ ] Never upload anything from `.cloudflare/` (local and test databases) to this database.

## 4. CHECK: the production database starts EMPTY
Run this after the migrations and again **right before** step 8:
```powershell
npx cf d1 query DB_ID --sql "SELECT (SELECT COUNT(*) FROM voices) AS voices, (SELECT COUNT(*) FROM voice_likes) AS voice_likes, (SELECT COUNT(*) FROM posts) AS posts, (SELECT COUNT(*) FROM post_likes) AS post_likes, (SELECT COUNT(*) FROM reports) AS reports, (SELECT COUNT(*) FROM contacts) AS contacts, (SELECT COUNT(*) FROM draws) AS draws, (SELECT COUNT(*) FROM backups) AS backups, (SELECT COUNT(*) FROM daily_stats) AS daily_stats"
```
- [ ] **Every number is 0.** If not, stop: it is the wrong database, or test data got in. Create a new one.
- [ ] After the deploy, `/voice` and `/post` show no posts.

## 5. Turnstile (bot check on /voice, /post and /contact)
- [ ] Dashboard → Turnstile → Add widget → hostname `koimikujido.com`, mode Managed.
- [ ] Site key (public): set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in `.env.production.local` before the build.
- [ ] Secret key: `TURNSTILE_SECRET` in step 7. Never use the test keys (`1x000…`) in production.

## 6. Cloudflare Access (only you can open /admin)
- [ ] Zero Trust → Access → Applications → Self-hosted. Add both paths:
      `koimikujido.com/admin*` and `koimikujido.com/api/admin*`.
- [ ] Policy: Allow → Emails → only your own address.
- [ ] Note the team domain (`xxx.cloudflareaccess.com`) and the application's AUD tag for step 7.

## 7. Secrets (never in git)
Create them in the dashboard (Worker → Settings → Variables and Secrets), or put them in a file outside this
folder and use `--secrets-file` with `cf deploy`.

| Name | Value |
| --- | --- |
| `COOKIE_SECRET` | a new long random string (not the local one) |
| `TURNSTILE_SECRET` | the real secret key from step 5 |
| `ACCESS_TEAM_DOMAIN` | `xxx.cloudflareaccess.com` |
| `ACCESS_AUD` | the AUD tag from step 6 |

Optional: `NEXT_PUBLIC_GA_ID` in `.env.production.local` (Google Analytics, loads only after consent).

## 8. Deploy — ONLY after the owner's "go"
- [ ] Step 4 was repeated and every number is 0.
```powershell
npm run build
```
```powershell
npm run deploy -- --skip-build
```

## 9. After the deploy
- [ ] `/`, `/draw`, a result page, `/voice`, `/post`, `/contact` open without errors.
- [ ] `/admin` in a private window shows the Access login, not the admin page.
- [ ] Send one real message through each form; then approve or delete it in `/admin`.
- [ ] https://pagespeed.web.dev (mobile) for `/`, `/draw`, a result page and `/voice`: this is the real
      performance score. The development PC is too slow to measure it.
