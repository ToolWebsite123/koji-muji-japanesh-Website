-- Step 13 (free limits): /voice and /post look up "which items did this device like?".
-- Without these indexes D1 scans (and bills) every like row on every page view.
CREATE INDEX IF NOT EXISTS idx_voice_likes_device ON voice_likes(device_key);
CREATE INDEX IF NOT EXISTS idx_post_likes_device ON post_likes(device_key);
