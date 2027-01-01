// Collection (図鑑, PRD G4) and draw days for streaks (G5), kept on this device.
// Separate from history (max 100 entries) so the collection never shrinks.

import { isKikkyo, KIKKYO_ORDER, type Kikkyo } from "./kikkyo";

export const PROGRESS_KEY = "koikoto:progress:v1";
// About 13 months of draw days is enough for streaks and monthly badges
const DAYS_MAX = 400;

export type Collected = {
  k: Kikkyo;
  l: string[]; // the fortune text, so the collection can show it without the server
  d: string; // first day drawn
  last: string; // last day drawn
  s: string; // slug of the last result
  n: number; // how many times (on different days)
};

export type Progress = {
  got: Record<string, Collected>;
  days: string[]; // fortune days with a draw, oldest first
  freezes: string[]; // missed days covered by a streak freeze (G5)
};

export type DrawRecord = { fid: string; kikkyo: Kikkyo; lines: string[]; day: string; slug: string };

export function emptyProgress(): Progress {
  return { got: {}, days: [], freezes: [] };
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const FID_RE = /^[a-z0-9_-]{1,32}$/;

// Storage can be edited by hand or come from an older version: keep only valid parts
export function parseProgress(raw: unknown): Progress {
  const p = emptyProgress();
  if (!raw || typeof raw !== "object") return p;
  const r = raw as Record<string, unknown>;
  if (r.got && typeof r.got === "object") {
    for (const [id, v] of Object.entries(r.got as Record<string, unknown>)) {
      const c = v as Partial<Collected> | null;
      if (
        FID_RE.test(id) &&
        c &&
        typeof c.k === "string" &&
        isKikkyo(c.k) &&
        Array.isArray(c.l) &&
        c.l.every((x) => typeof x === "string") &&
        typeof c.d === "string" &&
        DAY_RE.test(c.d) &&
        typeof c.last === "string" &&
        DAY_RE.test(c.last) &&
        typeof c.s === "string" &&
        typeof c.n === "number"
      ) {
        p.got[id] = { k: c.k, l: c.l.slice(0, 5), d: c.d, last: c.last, s: c.s, n: Math.max(1, Math.floor(c.n)) };
      }
    }
  }
  const days = (v: unknown) =>
    Array.isArray(v) ? [...new Set(v.filter((d): d is string => typeof d === "string" && DAY_RE.test(d)))].toSorted() : [];
  p.days = days(r.days).slice(-DAYS_MAX);
  p.freezes = days(r.freezes).slice(-DAYS_MAX);
  return p;
}

// Adds one collected message without touching draw days/streaks.
// Used for seasonal messages (Hook B): they belong in the 図鑑, but the
// streak is for the daily 恋みくじ only.
export function recordCollected(p: Progress, r: DrawRecord): Progress {
  const got = { ...p.got };
  const old = got[r.fid];
  if (!old) {
    got[r.fid] = { k: r.kikkyo, l: r.lines, d: r.day, last: r.day, s: r.slug, n: 1 };
  } else if (r.day > old.last) {
    got[r.fid] = { ...old, l: r.lines, last: r.day, s: r.slug, n: old.n + 1 };
  } else if (r.day < old.d) {
    // Older draw found later (e.g. restored from a backup)
    got[r.fid] = { ...old, d: r.day, n: old.n + 1 };
  }
  return { ...p, got };
}

// Adds one daily draw. Safe to call again for the same result (page reloads).
export function recordDraw(p: Progress, r: DrawRecord): Progress {
  const next = recordCollected(p, r);
  const days = next.days.includes(r.day) ? next.days : [...next.days, r.day].toSorted().slice(-DAYS_MAX);
  return { ...next, days };
}

// Short text fingerprint, used to find the fortune id of old history entries
// that were saved before ids were stored (FNV-1a, 32 bit).
export function textHash(lines: string[]): string {
  let h = 0x811c9dc5;
  for (const ch of lines.join("/")) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

export type CatalogItem = {
  id: string;
  k: Kikkyo;
  seasonal: boolean;
  h: string; // textHash of the fortune text (the text itself is not sent for locked cards)
};

export type CollectionStats = { total: number; got: number; byKikkyo: Record<Kikkyo, { total: number; got: number }> };

export function collectionStats(catalog: CatalogItem[], p: Progress): CollectionStats {
  const byKikkyo = Object.fromEntries(KIKKYO_ORDER.map((k) => [k, { total: 0, got: 0 }])) as CollectionStats["byKikkyo"];
  let got = 0;
  for (const c of catalog) {
    byKikkyo[c.k].total++;
    if (p.got[c.id]) {
      byKikkyo[c.k].got++;
      got++;
    }
  }
  return { total: catalog.length, got, byKikkyo };
}

// Adds history entries (F7) to the progress. Old entries have no fortune id:
// they are matched by their text fingerprint against the catalog.
export function syncFromHistory(
  p: Progress,
  history: { slug: string; day: string; kikkyo: Kikkyo; lines: string[]; fid?: string }[],
  catalog: CatalogItem[],
): Progress {
  const byHash = new Map(catalog.map((c) => [c.h, c.id]));
  let next = p;
  for (const e of history) {
    const fid = e.fid ?? byHash.get(textHash(e.lines));
    if (fid) next = recordDraw(next, { fid, kikkyo: e.kikkyo, lines: e.lines, day: e.day, slug: e.slug });
    else if (!next.days.includes(e.day)) next = { ...next, days: [...next.days, e.day].toSorted().slice(-DAYS_MAX) };
  }
  return next;
}

// --- Browser storage ---

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return parseProgress(raw ? JSON.parse(raw) : null);
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    // storage full or blocked
  }
}
