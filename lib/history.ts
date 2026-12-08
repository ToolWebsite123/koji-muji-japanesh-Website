// Fortune history kept on this device only (PRD F7: last 100, localStorage).
// No nickname is stored here: only what is needed to list past results.

import type { Kikkyo } from "./kikkyo";

export const HISTORY_KEY = "koikoto:history:v1";
export const HISTORY_MAX = 100;

export type HistoryEntry = {
  slug: string;
  day: string; // fortune day "YYYY-MM-DD" (JST)
  kikkyo: Kikkyo;
  lines: string[];
  taian: boolean;
  fid?: string; // fortune id (added for the 図鑑, G4; missing in older entries)
};

const KIKKYO_IDS: readonly string[] = ["daidaikichi", "daikichi", "daikyo"];

// Accept only well-formed entries (storage can be edited by hand or be from an old version)
export function isHistoryEntry(v: unknown): v is HistoryEntry {
  if (!v || typeof v !== "object") return false;
  const e = v as Record<string, unknown>;
  return (
    typeof e.slug === "string" &&
    /^[a-z0-9]{10}$/.test(e.slug) &&
    typeof e.day === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(e.day) &&
    typeof e.kikkyo === "string" &&
    KIKKYO_IDS.includes(e.kikkyo) &&
    Array.isArray(e.lines) &&
    e.lines.length <= 5 &&
    e.lines.every((l) => typeof l === "string" && l.length <= 40) &&
    typeof e.taian === "boolean" &&
    (e.fid === undefined || (typeof e.fid === "string" && /^[a-z0-9_-]{1,32}$/.test(e.fid)))
  );
}

// Newest first, one entry per slug, at most 100
export function mergeHistory(current: HistoryEntry[], incoming: HistoryEntry[]): HistoryEntry[] {
  const bySlug = new Map<string, HistoryEntry>();
  for (const e of [...incoming, ...current]) if (!bySlug.has(e.slug)) bySlug.set(e.slug, e);
  return [...bySlug.values()]
    .sort((a, b) => (a.day === b.day ? 0 : a.day < b.day ? 1 : -1))
    .slice(0, HISTORY_MAX);
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter(isHistoryEntry) : [];
  } catch {
    return []; // private mode / storage blocked
  }
}

function save(list: HistoryEntry[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch {
    // storage full or blocked: history just isn't kept
  }
}

export function addToHistory(entry: HistoryEntry) {
  save(mergeHistory(loadHistory(), [entry]));
}

// Returns how many entries were new
export function importHistory(entries: HistoryEntry[]): number {
  const before = loadHistory();
  const merged = mergeHistory(before, entries.filter(isHistoryEntry));
  save(merged);
  const known = new Set(before.map((e) => e.slug));
  return merged.filter((e) => !known.has(e.slug)).length;
}

export function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
}

// Backup codes look like "K7M2-P9QX" (no 0/O, 1/I/L to avoid mix-ups)
export const BACKUP_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function normalizeBackupCode(input: string): string | null {
  const code = input.normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length !== 8) return null;
  for (const ch of code) if (!BACKUP_ALPHABET.includes(ch)) return null;
  return code;
}

export function formatBackupCode(code: string): string {
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}
