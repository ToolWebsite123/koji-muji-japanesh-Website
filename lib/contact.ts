// Shared rules for the お問い合わせ form (PRD F8). Used by the browser and the API.

export const CONTACT_KINDS = [
  { id: "usage", label: "使いかたについて" },
  { id: "bug", label: "不具合の報告" },
  { id: "delete", label: "結果ページ・投稿・情報の削除や訂正" },
  { id: "other", label: "その他（ご意見・取材など）" },
] as const;

export type ContactKind = (typeof CONTACT_KINDS)[number]["id"];

export const CONTACT_LIMITS = { name: 30, email: 254, messageMin: 10, messageMax: 2000 };

// Simple check; the real test is whether a reply arrives
export function isEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= CONTACT_LIMITS.email;
}

// PRD Section 4: many users are young. If a message talks about self-harm,
// show a gentle note with a public help line (shown in the browser only).
const CARE_WORDS = ["死にたい", "しにたい", "消えたい", "きえたい", "自殺", "じさつ", "自傷", "リスカ", "生きるのがつらい", "生きていたくない"];

export function needsCare(text: string): boolean {
  const t = text.normalize("NFKC");
  return CARE_WORDS.some((w) => t.includes(w));
}
