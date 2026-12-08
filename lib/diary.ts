// 恋日記 (PRD G6): one short note + mood per fortune day.
// Private: kept only on this device (login sync comes with G2).

export const DIARY_KEY = "koikoto:diary:v1";
export const NOTE_MAX = 60;

export const MOODS = [
  { id: "good", label: "うれしい", mark: "◎" },
  { id: "calm", label: "ふつう", mark: "○" },
  { id: "down", label: "もやもや", mark: "△" },
] as const;
export type Mood = (typeof MOODS)[number]["id"];

export type DiaryEntry = { mood: Mood; note: string; slug: string; at: number };
export type Diary = Record<string, DiaryEntry>; // key: fortune day "YYYY-MM-DD"

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MOOD_IDS: readonly string[] = MOODS.map((m) => m.id);

export function cleanNote(text: string): string {
  // One line, no control characters, at most NOTE_MAX characters
  // oxlint-disable-next-line no-control-regex -- removing control characters is the point
  return Array.from(text.replace(/[\u0000-\u001f\u007f]/g, " ").trim())
    .slice(0, NOTE_MAX)
    .join("");
}

export function parseDiary(raw: unknown): Diary {
  const out: Diary = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [day, v] of Object.entries(raw as Record<string, unknown>)) {
    const e = v as Partial<DiaryEntry> | null;
    if (
      DAY_RE.test(day) &&
      e &&
      typeof e.mood === "string" &&
      MOOD_IDS.includes(e.mood) &&
      typeof e.note === "string" &&
      typeof e.slug === "string" &&
      typeof e.at === "number"
    ) {
      out[day] = { mood: e.mood as Mood, note: cleanNote(e.note), slug: e.slug, at: e.at };
    }
  }
  return out;
}

export function setEntry(d: Diary, day: string, entry: Omit<DiaryEntry, "at">, now = Date.now()): Diary {
  return { ...d, [day]: { ...entry, note: cleanNote(entry.note), at: now } };
}

export function removeEntry(d: Diary, day: string): Diary {
  const next = { ...d };
  delete next[day];
  return next;
}

// Entries of one month ("YYYY-MM"), oldest first
export function monthEntries(d: Diary, month: string): [string, DiaryEntry][] {
  return Object.entries(d)
    .filter(([day]) => day.startsWith(`${month}-`))
    .toSorted(([a], [b]) => (a < b ? -1 : 1));
}

export function moodCounts(entries: [string, DiaryEntry][]): Record<Mood, number> {
  const c: Record<Mood, number> = { good: 0, calm: 0, down: 0 };
  for (const [, e] of entries) c[e.mood]++;
  return c;
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const t = y * 12 + (m - 1) + delta;
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}`;
}

// Calendar cells for a month: null = empty cell before the 1st (weeks start on Sunday)
export function monthCells(month: string): (string | null)[] {
  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: first }, () => null);
  for (let i = 1; i <= days; i++) cells.push(`${month}-${String(i).padStart(2, "0")}`);
  return cells;
}

// --- Browser storage ---

export function loadDiary(): Diary {
  try {
    const raw = localStorage.getItem(DIARY_KEY);
    return parseDiary(raw ? JSON.parse(raw) : null);
  } catch {
    return {};
  }
}

export function saveDiary(d: Diary) {
  try {
    localStorage.setItem(DIARY_KEY, JSON.stringify(d));
  } catch {
    // storage full or blocked
  }
}
