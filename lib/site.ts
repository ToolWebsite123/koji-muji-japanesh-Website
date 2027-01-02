// Site-wide constants and the site's own address.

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
  email: "koimikujodo45@gmail.com", // owner-supplied 2027-01-02
};

// Last content update of the legal pages (運営者情報・利用規約・
// プライバシーポリシー・外部送信ポリシー・免責事項), ISO like
// lib/content-dates.ts; LegalPage formats it for display. One shared
// value so the five pages can never show five different dates again
// (2027-01-02: they showed 2026-12-20/21 and 2027-01-01 mixed, while
// sitemap lastModified already said 2027-01-01 — the legal wording
// change of that day). Change this only when their text really changes.
export const LEGAL_UPDATED = "2027-01-02";
