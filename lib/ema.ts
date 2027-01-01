// 恋の絵馬: wish wall. Approved only, plain text, no contact info.
export const EMA_MAX = 80;
export const EMA_PER_DAY = 3;
export function normalizeEma(raw: string): string {
  return raw.replace(/\r\n?/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean).join("\n").trim();
}
export function emaLength(s: string): number {
  return [...new Intl.Segmenter("ja", { granularity: "grapheme" }).segment(s.replace(/\n/g, ""))].length;
}
export function checkEma(raw: string): "empty" | "too_long" | null {
  const body = normalizeEma(raw);
  if (emaLength(body) < 3) return "empty";
  if (emaLength(body) > EMA_MAX) return "too_long";
  return null;
}
