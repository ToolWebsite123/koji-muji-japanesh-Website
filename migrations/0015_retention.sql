-- Retention clocks for the privacy policy §3 (lib/retention.ts).
-- contacts.read_at: when the owner marked the message read (= handling
-- ended); deleted within 1 year after that. Backfilled from created_at
-- for messages read before this column existed (also done in lib/db.ts).
-- push_subscriptions.updated_at: last registration/refresh; the endpoint
-- is deleted at most 1 year after that (or at once when turned off).
ALTER TABLE contacts ADD COLUMN read_at INTEGER;
UPDATE contacts SET read_at = created_at WHERE status = 'read' AND read_at IS NULL;
ALTER TABLE push_subscriptions ADD COLUMN updated_at INTEGER;
