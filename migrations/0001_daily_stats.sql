-- Daily totals for the whole site (PRD Section 12, Phase 1 data).
-- One row per JST "fortune day" (the day resets at 04:00 JST).
-- draws: how many fortunes were drawn that day (home page counter)
-- daidaikichi_count: how many 大大吉 were given that day (site-wide quota, F4)
CREATE TABLE IF NOT EXISTS daily_stats (
  date TEXT PRIMARY KEY,               -- "YYYY-MM-DD" (JST fortune day)
  draws INTEGER NOT NULL DEFAULT 0,
  daidaikichi_count INTEGER NOT NULL DEFAULT 0
);
