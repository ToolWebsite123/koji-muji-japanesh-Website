// 最終更新日 (content last-updated date) per content page, shown on the page
// and as JSON-LD dateModified. These are CONTENT dates, not "today": each
// value is the date of the last content change to that page's content file
// in git history (checked 2026-12-21, seiza/aisho-methods added
// 2027-01-01; enkyori/ketsueki expanded 2027-01-02; wiring-only changes
// like OG images do not count). When a
// page's content changes, update its date here in the same commit.
export const CONTENT_UPDATED = {
  home: "2026-12-21",
  // 2027-01-01: 相性% wording fix + ほかの相性の見方 section (audit piece 2)
  aisho: "2027-01-01",
  signs: "2026-12-21",
  "love-type": "2026-12-21",
  soulmate: "2026-12-21",
  kataomoi: "2026-12-21",
  fukuen: "2026-12-21",
  shinnen: "2026-12-20",
  season: "2026-12-21",
  print: "2026-12-20",
  words: "2026-12-20",
  "omikuji-junban": "2026-12-21",
  tarot: "2026-12-21",
  tanjoubi: "2026-12-21",
  jinja: "2026-12-21",
  calendar: "2026-12-21",
  // 2027-01-01 legal wording; matches sitemap lastModified (lib/seo-pages.ts)
  "about-mikuji": "2027-01-01",
  faq: "2027-01-01",
  "signs-line": "2026-12-21",
  "signs-shokuba": "2026-12-21",
  "love-type-aisho": "2026-12-21",
  kotoba: "2026-12-21",
  worry: "2026-12-21",
  // 2027-01-02: how-to / tables / FAQ expanded on both pages
  enkyori: "2027-01-02",
  ketsueki: "2027-01-02",
  // Phase D pages, written 2027-01-01 (audit H1: JSON-LD + this date)
  seiza: "2027-01-01",
  "aisho-gogyo": "2027-01-01",
  "aisho-seimei": "2027-01-01",
  "aisho-kyusei": "2027-01-01",
  "aisho-suuhi": "2027-01-01",
} as const;

export type ContentPage = keyof typeof CONTENT_UPDATED;

// "2026-12-21" -> "2026年12月21日"
export function formatContentDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}年${m}月${d}日`;
}
