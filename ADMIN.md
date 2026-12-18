# Admin guide — 恋ことみくじ (owner only)

The admin is one door for the owner only. There is no user login on
this site and nothing is locked for visitors; this page only protects
moderation (approving/hiding/deleting posts and reading contact
messages). It runs on the Cloudflare free plan ($0) — no Cloudflare
Access / Zero Trust (its free plan asks for a card).

## How it behaves

- **Without login, the admin does not exist.** `/admin` and every
  `/api/admin/*` route answer a plain **404**, exactly like a page
  that was never there — no login form, no hint. The one exception is
  **`/admin/login`**, which shows a single password box. (The login
  API it posts to is the matching exception.)
- The password is the `ADMIN_SECRET` Worker secret, compared
  timing-safely (both sides hashed, then every byte compared).
- A correct password sets a signed session cookie: **HttpOnly,
  Secure, SameSite=Strict, 7 days**. After 7 days, log in again.
- **5 wrong tries per IP within 15 minutes block that IP for
  15 minutes.** During the block even the right password is refused.
  Only wrong tries count; a successful login clears the counter;
  tries during the block do not extend it. The counter lives in D1
  (`rate_limits` table) keyed by a **hash** of the IP — the raw IP is
  never stored.
- If `ADMIN_SECRET` is missing or shorter than 12 characters, login
  simply never succeeds (same generic refusal as a wrong password).
  The admin fails closed.

## Log in / log out

1. Open `/admin/login` (type the address yourself; it is not linked
   anywhere on the site).
2. Enter the password and press ログイン. You land on `/admin`.
3. Press **ログアウト** (top right of `/admin`) to end the session.
   The cookie is cleared and you return to `/admin/login`.

Tabs in `/admin`, each with a pending counter:

| Tab | Data | Notes |
| --- | --- | --- |
| 恋の声 | `posts` (みんなの恋の声) | 確認待ち / 公開中 / 非表示 / 見送り |
| みんなの声 | `voices` (みんなの声ボード) | same views, plus 状況 (status) select and a short reply |
| 通報 | reported items from both | 公開 / 非公開 / 削除, 報告を解除 |
| お問い合わせ | `contacts` | 未読 / 既読 / すべて, 既読にする, 削除 |

Buttons: **公開** approves and unhides (one tap makes it public;
posts flagged 要配慮 can never be published), **非公開** hides it
(reversible with 公開), **削除** deletes it after a confirmation
(likes and reports go with it). IPs and device keys are never shown
in the admin.

## If the secret leaks — change it in the Cloudflare dashboard

The value must **never** go in chat, git, code, or a plain-text
variable. If it may have leaked (seen in a log, pasted somewhere,
shared by mistake), rotate it:

1. Generate a new long random string (at least 12 characters; much
   longer is better) and keep it in your password manager.
2. Cloudflare dashboard → **Workers & Pages** → the site's Worker →
   **Settings** → **Variables and Secrets**.
3. Edit `ADMIN_SECRET`. Make sure its type is **Secret** (encrypted),
   not a plain-text variable — a plain variable's value can appear in
   build logs. Paste the new value there directly and save/deploy if
   the dashboard asks.
4. Delete any old plain-text `ADMIN_SECRET` variable and the unused
   `ACCESS_TEAM_DOMAIN` / `ACCESS_AUD` entries if they still exist.
5. Log in again at `/admin/login` with the new password. Changing the
   secret also invalidates every existing session cookie, so all
   devices are logged out at once.

Do not send the old or new value to anyone, including in chat with
your assistant — the dashboard is the only place it is typed.

## Local testing (.dev.vars)

Local dev and E2E use a dummy password from `.dev.vars` in the repo
root (never a real secret):

```
COOKIE_SECRET=<any local dummy string>
ADMIN_SECRET=local-e2e-admin-secret
TURNSTILE_SECRET=<Cloudflare's public test secret, see .dev.vars.example>
```

`.dev.vars` is listed in `.gitignore` (`.dev.vars*`, with only
`.dev.vars.example` allowed), so it is never committed. Check with
`git check-ignore .dev.vars` if unsure. The E2E helper
(`e2e/ugc-helpers.ts`) uses the same dummy value; override it with
`E2E_ADMIN_SECRET` if you change your local file. Localhost without a
Cloudflare IP is exempt from the 5-try block so local testing cannot
lock you out; production requests always carry the Cloudflare IP, so
the block applies there.
