// 吉凶 names. Kept apart from lib/fortunes.ts so browser code can use the
// labels without downloading the whole fortune list.

export type Kikkyo = "daidaikichi" | "daikichi" | "daikyo";

export const KIKKYO_LABEL: Record<Kikkyo, string> = {
  daidaikichi: "大大吉",
  daikichi: "大吉",
  daikyo: "大凶",
};
