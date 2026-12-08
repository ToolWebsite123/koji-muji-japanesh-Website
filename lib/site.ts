// Site-wide constants and the site's own address (server only).

import { headers } from "next/headers";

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
export const LEGAL_UPDATED = "2026年12月8日";

// "https://example.com" for the current request. OGP images need full URLs.
// (Step 4.8 SEO can replace this with a fixed production URL.)
export async function siteOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:5173";
  const local = /^(localhost|127\.0\.0\.1|\[::1\]|\d+\.\d+\.\d+\.\d+)(:\d+)?$/.test(host);
  const proto = h.get("x-forwarded-proto") ?? (local ? "http" : "https");
  return `${proto}://${host}`;
}
