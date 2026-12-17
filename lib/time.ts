// All dates on this site are Japan time (JST = UTC+9), never the server's or the
// visitor's own time zone.

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const RESET_HOUR = 4; // A "fortune day" starts at 04:00 JST (PRD F4)

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

// "YYYY-MM-DD" of the JST calendar date at the given moment
export function jstDate(nowMs: number = Date.now()): string {
  return new Date(nowMs + JST_OFFSET_MS).toISOString().slice(0, 10);
}

// "YYYY-MM-DD" of the fortune day (changes at 04:00 JST, not midnight)
export function fortuneDay(nowMs: number = Date.now()): string {
  return jstDate(nowMs - RESET_HOUR * 60 * 60 * 1000);
}

// Add whole days to a "YYYY-MM-DD" string
export function addDays(date: string, days: number): string {
  const ms = Date.parse(`${date}T00:00:00Z`) + days * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

// Days between two "YYYY-MM-DD" strings (b - a)
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

// "12月7日（月）"
export function formatJaDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日（${WEEKDAYS[d.getUTCDay()]}）`;
}

// Epoch ms when the current fortune day started (04:00 JST)
export function fortuneDayStartMs(nowMs: number = Date.now()): number {
  return Date.parse(`${fortuneDay(nowMs)}T04:00:00+09:00`);
}

// Epoch ms of the next 04:00 JST reset (when the next draw opens)
export function nextResetMs(nowMs: number = Date.now()): number {
  return fortuneDayStartMs(nowMs) + 86_400_000;
}

// "あと7時間23分" / "あと45分" / "あと1分未満" until the next reset
export function formatUntilReset(nowMs: number = Date.now()): string {
  const ms = Math.max(0, nextResetMs(nowMs) - nowMs);
  const totalMin = Math.floor(ms / 60_000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0) return `あと${h}時間${m}分`;
  if (m > 0) return `あと${m}分`;
  return "あと1分未満";
}
