// 吉凶 levels. Kept apart from lib/fortunes.ts so browser code can use the
// labels without downloading the whole fortune list.

// Best first. This order is used everywhere (しくみ page, history counters, 図鑑 filters).
export const KIKKYO_ORDER = ["daidaikichi", "daikichi", "chukichi", "shokichi", "kichi", "suekichi", "daikyo"] as const;

export type Kikkyo = (typeof KIKKYO_ORDER)[number];

export const KIKKYO_LABEL: Record<Kikkyo, string> = {
  daidaikichi: "大大吉",
  daikichi: "大吉",
  chukichi: "中吉",
  shokichi: "小吉",
  kichi: "吉",
  suekichi: "末吉",
  daikyo: "大凶",
};

// Badge colors (Tailwind classes). Share and OG images use the same colors as hex values.
export const KIKKYO_BADGE: Record<Kikkyo, string> = {
  daidaikichi: "bg-gold text-on-gold",
  daikichi: "bg-primary text-white",
  chukichi: "bg-primary-dark text-white",
  shokichi: "bg-kikkyo-pink text-on-gold",
  kichi: "bg-kikkyo-green text-on-gold",
  suekichi: "bg-kikkyo-lavender text-on-gold",
  daikyo: "bg-dark-card text-white",
};

export function isKikkyo(v: unknown): v is Kikkyo {
  return (KIKKYO_ORDER as readonly unknown[]).includes(v);
}

// Accent color per level (letter ribbon, icon, letter box). Hex so SVG and canvas can use it.
export const KIKKYO_ACCENT: Record<Kikkyo, string> = {
  daidaikichi: "#C99545",
  daikichi: "#D6305A",
  chukichi: "#A91F44",
  shokichi: "#E98AA6",
  kichi: "#6E9E63",
  suekichi: "#8C74B0",
  daikyo: "#5B3F63",
};
