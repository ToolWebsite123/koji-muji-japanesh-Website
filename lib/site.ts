// Site-wide constants and the site's own address (server only).

import { headers } from "next/headers";
import { ogOrigin } from "./site-url";

export const SITE_NAME = "恋ことみくじ";
export { SITE_URL } from "./site-url";

// ---------------------------------------------------------------------------
// Operator details shown on 運営者情報 / プライバシーポリシー (PRD F8).
// TODO before launch: replace the placeholders with your real details.
// ---------------------------------------------------------------------------
export const OPERATOR = {
  name: "恋ことみくじ運営事務局", // placeholder: your name or handle
  country: "パキスタン", // where the site is run from (APPI: 外的環境の把握)
  established: "2026年12月",
};

// Last update of the legal pages (change when their text changes)
export const LEGAL_UPDATED = "2026年12月20日";

// Origin of the host serving THIS request, for share images (og:image /
// twitter:image) only: workers.dev today, koimikujido.com after the domain
// connects, localhost in dev — no code change when the domain moves.
// Only the Host header is read, never x-forwarded-host (a client can send
// that itself), and ogOrigin() allowlists our own hosts with a SITE_URL
// fallback, so a spoofed Host cannot point previews at another site.
export async function siteOrigin(): Promise<string> {
  return ogOrigin((await headers()).get("host"));
}
