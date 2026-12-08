-- PRD G1: who drew (anonymous cookie id "a:..." or login id "u:..."),
-- and one draw per user per fortune day enforced by the database.
-- Anonymous ids are set to NULL after 90 days (privacy policy).
ALTER TABLE draws ADD COLUMN user_key TEXT;
-- NULLs never clash in a UNIQUE index, so old rows without a key are fine
CREATE UNIQUE INDEX IF NOT EXISTS idx_draws_user_day ON draws(user_key, draw_date);
