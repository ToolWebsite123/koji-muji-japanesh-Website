// "今日ひかれた恋みくじ" counter for the home page.
// Cached in memory for 60 seconds (PRD G1) so a busy home page
// does not read the database on every visit.

import { getDb } from "./db";
import { fortuneDay } from "./time";

const CACHE_MS = 60_000;
let cache: { day: string; draws: number; at: number } | null = null;

// Number of fortunes drawn today (JST fortune day), or null if the DB is unavailable
export async function getTodayDrawCount(): Promise<number | null> {
  const day = fortuneDay();
  const now = Date.now();
  if (cache && cache.day === day && now - cache.at < CACHE_MS) return cache.draws;

  try {
    const db = await getDb();
    const row = await db
      .prepare("SELECT draws FROM daily_stats WHERE date = ?")
      .bind(day)
      .first<{ draws: number }>();
    const draws = row?.draws ?? 0;
    cache = { day, draws, at: now };
    return draws;
  } catch (err) {
    console.error("getTodayDrawCount failed", err);
    return null;
  }
}
