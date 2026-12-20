// No imports: also read by the E2E tests (Node, outside the app).

// Pages that search engines may index. sitemap.xml is built from this list.
// Personal pages (draw form, history, 図鑑, diary, results, admin, offline) are noindex.
export const INDEXED_PAGES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/calendar", priority: 0.8, changeFrequency: "daily" },
  { path: "/aisho", priority: 0.8, changeFrequency: "monthly" },
  { path: "/signs", priority: 0.8, changeFrequency: "monthly" },
  { path: "/words", priority: 0.7, changeFrequency: "monthly" },
  { path: "/kotoba", priority: 0.7, changeFrequency: "monthly" },
  { path: "/shinnen", priority: 0.7, changeFrequency: "yearly" },
  { path: "/print", priority: 0.6, changeFrequency: "yearly" },
  { path: "/love-type", priority: 0.7, changeFrequency: "yearly" },
  { path: "/soulmate", priority: 0.7, changeFrequency: "yearly" },
  { path: "/kataomoi", priority: 0.7, changeFrequency: "monthly" },
  { path: "/fukuen", priority: 0.7, changeFrequency: "monthly" },
  { path: "/tools", priority: 0.8, changeFrequency: "monthly" },
  { path: "/season", priority: 0.6, changeFrequency: "monthly" },
  { path: "/post", priority: 0.6, changeFrequency: "daily" },
  { path: "/voice", priority: 0.5, changeFrequency: "weekly" },
  // Worry guides: support/guide angle only, they do not target the main
  // tool keywords 片思い占い (/kataomoi) or 復縁占い (/fukuen).
  { path: "/worry", priority: 0.6, changeFrequency: "monthly" },
  { path: "/worry/kataomoi", priority: 0.5, changeFrequency: "monthly" },
  { path: "/worry/henshin-machi", priority: 0.5, changeFrequency: "monthly" },
  { path: "/worry/kokuhaku", priority: 0.5, changeFrequency: "monthly" },
  { path: "/worry/koukaichu", priority: 0.5, changeFrequency: "monthly" },
  { path: "/worry/shitsuren", priority: 0.5, changeFrequency: "monthly" },
  { path: "/worry/fukuen", priority: 0.5, changeFrequency: "monthly" },
  { path: "/worry/deai", priority: 0.5, changeFrequency: "monthly" },
  { path: "/about-mikuji", priority: 0.6, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
  { path: "/about", priority: 0.4, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/external", priority: 0.2, changeFrequency: "yearly" },
  { path: "/disclaimer", priority: 0.2, changeFrequency: "yearly" },
];
