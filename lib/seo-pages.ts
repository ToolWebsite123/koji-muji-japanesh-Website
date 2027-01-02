// No imports: also read by the E2E tests (Node, outside the app).

// Pages that search engines may index. sitemap.xml is built from this list.
// Personal pages (draw form, history, 図鑑, diary, results, admin, offline) are noindex.
// lastModified is the real date the page content last changed (from git
// history of the page/content files; re-checked 2027-01-01 for audit
// H9 — guide-step sections, the /aisho methods section and the legal
// wording moved their pages to 2027-01-01, while wiring-only changes
// like OG images, breadcrumbs and board gating do not count, so e.g.
// /signs/line and /voice keep their older dates). It is NOT
// auto-updated: when a page's content changes, update its date by hand.
// Never put a guessed or future date here.
// Indexing switches. While false, the pages are noindex,follow and stay
// out of sitemap.xml and llms.txt. Owner change (2026-12-21, Group C):
// the Group A noindex is CANCELLED — both are ON again (indexable, in
// sitemap.xml and llms.txt). Only /kotoba filter variants
// (?status= / ?kikkyo= / ?q=) stay noindex; plain ?page=N keeps a
// self-referencing canonical (app/kotoba/KotobaIndex.tsx).
// - KOTOBA_INDEXABLE: the 427 /kotoba/f001-f427 message pages
//   (the /kotoba list itself stays indexable either way)
// - WORRY_INDEXABLE: /worry and its 8 theme pages
// Flip to true (and redeploy) to make them indexable again; the metadata,
// sitemap and llms.txt all read these flags.
//
// AdSense low-value guard (2027-01-02, owner order): phased indexing ON.
// The 427 kotoba detail pages are repetitive programmatic inventory
// (median ~115 unique chars); presenting them as 82% of the sitemap on
// a new domain is the site's biggest low-value-content risk. Detail
// pages stay live for users/sharing (noindex,follow, out of sitemap and
// llms.txt) while the /kotoba list and all core tool/content pages stay
// indexable. Flip back only after the pages carry genuinely unique
// value or the domain has established authority. Note: noindex alone
// is not a guaranteed AdSense solution (AIRF 1.0 Phase 08).
export const KOTOBA_INDEXABLE = false;
export const WORRY_INDEXABLE = true;

const ALL_INDEXED_PAGES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" | "yearly"; lastModified: string }[] = [
  { path: "/", priority: 1, changeFrequency: "daily", lastModified: "2027-01-01" },
  { path: "/calendar", priority: 0.8, changeFrequency: "daily", lastModified: "2027-01-01" },
  { path: "/aisho", priority: 0.8, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/signs", priority: 0.8, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/signs/line", priority: 0.7, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/signs/shokuba", priority: 0.7, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/words", priority: 0.7, changeFrequency: "monthly", lastModified: "2026-12-20" },
  { path: "/omikuji-junban", priority: 0.7, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/tarot", priority: 0.8, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/tanjoubi", priority: 0.8, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/jinja", priority: 0.7, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/kotoba", priority: 0.7, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/shinnen", priority: 0.7, changeFrequency: "yearly", lastModified: "2026-12-20" },
  { path: "/print", priority: 0.6, changeFrequency: "yearly", lastModified: "2026-12-20" },
  { path: "/love-type", priority: 0.7, changeFrequency: "yearly", lastModified: "2027-01-01" },
  { path: "/love-type/aisho", priority: 0.7, changeFrequency: "monthly", lastModified: "2026-12-21" },
  // The 36 /love-type/aisho/[pair] pages are appended in app/sitemap.xml/route.ts
  // from lib/love-type-pairs.ts (same pattern as the /kotoba/[id] pages).
  { path: "/soulmate", priority: 0.7, changeFrequency: "yearly", lastModified: "2026-12-20" },
  { path: "/kataomoi", priority: 0.7, changeFrequency: "monthly", lastModified: "2026-12-20" },
  { path: "/fukuen", priority: 0.7, changeFrequency: "monthly", lastModified: "2026-12-20" },
  { path: "/enkyori", priority: 0.7, changeFrequency: "monthly", lastModified: "2027-01-02" },
  { path: "/ketsueki", priority: 0.7, changeFrequency: "monthly", lastModified: "2027-01-02" },
  { path: "/guide", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/news", priority: 0.5, changeFrequency: "weekly", lastModified: "2027-01-01" },
  { path: "/column", priority: 0.7, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/column/valentine-kokuhaku", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/column/white-day-okaeshi", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/column/tanabata-negai", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/column/natsu-matsuri-kokuhaku", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/column/sotsugyo-kokuhaku", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/column/halloween-kokuhaku", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/column/christmas-eve-kokuhaku", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/column/kekka-no-mikata", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/aisho/gogyo", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/aisho/seimei", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/aisho/kyusei", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/aisho/suuhi", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/seiza", priority: 0.7, changeFrequency: "daily", lastModified: "2027-01-01" },
  { path: "/ema", priority: 0.6, changeFrequency: "daily", lastModified: "2027-01-01" },
  { path: "/tools", priority: 0.8, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/season", priority: 0.6, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/post", priority: 0.6, changeFrequency: "daily", lastModified: "2026-12-21" },
  { path: "/voice", priority: 0.5, changeFrequency: "weekly", lastModified: "2026-12-20" },
  // Worry guides: support/guide angle only, they do not target the main
  // tool keywords 片思い占い (/kataomoi) or 復縁占い (/fukuen).
  { path: "/worry", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/worry/kataomoi", priority: 0.5, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/worry/henshin-machi", priority: 0.5, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/worry/kokuhaku", priority: 0.5, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/worry/koukaichu", priority: 0.5, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/worry/shitsuren", priority: 0.5, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/worry/fukuen", priority: 0.5, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/worry/deai", priority: 0.5, changeFrequency: "monthly", lastModified: "2026-12-21" },
  { path: "/worry/enkyori", priority: 0.5, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/about-mikuji", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/faq", priority: 0.6, changeFrequency: "monthly", lastModified: "2027-01-01" },
  { path: "/about", priority: 0.4, changeFrequency: "yearly", lastModified: "2027-01-02" },
  { path: "/en", priority: 0.3, changeFrequency: "yearly", lastModified: "2027-01-02" },
  { path: "/contact", priority: 0.3, changeFrequency: "yearly", lastModified: "2027-01-02" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly", lastModified: "2027-01-02" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly", lastModified: "2027-01-02" },
  { path: "/external", priority: 0.2, changeFrequency: "yearly", lastModified: "2027-01-01" },
  { path: "/disclaimer", priority: 0.2, changeFrequency: "yearly", lastModified: "2027-01-01" },
];

export const INDEXED_PAGES = ALL_INDEXED_PAGES.filter(
  (p) => WORRY_INDEXABLE || (p.path !== "/worry" && !p.path.startsWith("/worry/")),
);
