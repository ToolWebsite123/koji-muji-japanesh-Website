// Public aggregate stats for the home page (Hook A + D, Phase A):
// today's real draw total, this month's real total, the real 吉凶 mix
// for today and this month, and how many 大大吉 are really left today
// under the site-wide daily limit. Aggregate counts only — no nickname,
// status or device data ever leaves this query.
// Cached in memory for 60 seconds so a busy home page does not read the
// database on every visit.

import { getDb } from "./db";
import { DAIDAIKICHI_DAILY_LIMIT, isSpecialDay } from "./draw";
import { isKikkyo } from "./kikkyo";
import { emptyKikkyoCounts, type PublicStats } from "./stats-calc";
import { fortuneDay } from "./time";

const CACHE_MS = 60_000;
let cache: { day: string; stats: PublicStats; at: number } | null = null;

// Real aggregate stats, or null if the DB is unavailable (the UI then
// shows nothing rather than a made-up number).
export async function getPublicStats(): Promise<PublicStats | null> {
  const day = fortuneDay();
  const now = Date.now();
  if (cache && cache.day === day && now - cache.at < CACHE_MS) return cache.stats;

  try {
    const db = await getDb();
    const month = day.slice(0, 7);
    const [todayRow, monthRow, todayMix, monthMix] = await Promise.all([
      db
        .prepare("SELECT draws, daidaikichi_count FROM daily_stats WHERE date = ?")
        .bind(day)
        .first<{ draws: number; daidaikichi_count: number }>(),
      db
        .prepare("SELECT COALESCE(SUM(draws), 0) AS draws FROM daily_stats WHERE date LIKE ?")
        .bind(`${month}-%`)
        .first<{ draws: number }>(),
      db
        .prepare("SELECT kikkyo, COUNT(*) AS n FROM draws WHERE draw_date = ? GROUP BY kikkyo")
        .bind(day)
        .all<{ kikkyo: string; n: number }>(),
      db
        .prepare("SELECT kikkyo, COUNT(*) AS n FROM draws WHERE draw_date LIKE ? GROUP BY kikkyo")
        .bind(`${month}-%`)
        .all<{ kikkyo: string; n: number }>(),
    ]);
    const mix = (rows: { kikkyo: string; n: number }[]) => {
      const counts = emptyKikkyoCounts();
      for (const r of rows) if (isKikkyo(r.kikkyo)) counts[r.kikkyo] = r.n;
      return counts;
    };
    const specialDay = isSpecialDay(day);
    const stats: PublicStats = {
      day,
      draws: todayRow?.draws ?? 0,
      monthDraws: monthRow?.draws ?? 0,
      todayByKikkyo: mix(todayMix.results),
      monthByKikkyo: mix(monthMix.results),
      specialDay,
      daidaikichiLeft: specialDay
        ? Math.max(0, DAIDAIKICHI_DAILY_LIMIT - (todayRow?.daidaikichi_count ?? 0))
        : null,
    };
    cache = { day, stats, at: now };
    return stats;
  } catch (err) {
    console.error("getPublicStats failed", err);
    return null;
  }
}
