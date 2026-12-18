-- /voice public list: popular sort and category filter ordered by likes,
-- and the 「みんなの声で生まれた機能」 strip ordered by reviewed_at.
-- idx_voices_public (0007) only covers moderation/hidden/created_at, so the
-- default popular view sorted without an index on every request.
CREATE INDEX IF NOT EXISTS idx_voices_popular ON voices(moderation, hidden, likes DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_voices_category ON voices(moderation, hidden, category, likes DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_voices_born ON voices(moderation, hidden, stage, reviewed_at DESC);
