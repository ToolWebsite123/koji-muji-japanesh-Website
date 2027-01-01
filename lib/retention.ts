// Retention cleanup for everything the privacy policy (§3) puts a
// deadline on, beyond the UGC posts in lib/ugc.ts. Run opportunistically
// on ~2% of writes (lib/ugc-server.ts maybeCleanupUgc) — there is no
// scheduled job, so the policy says old rows are deleted 順次
// (sequentially, as traffic comes), never an exact instant.

import { ugcCleanupSql } from "./ugc";

const DAY_MS = 86_400_000;

// お問い合わせ: deleted within 1 year after handling ends. Handling end
// is the admin marking the message read (contacts.read_at, set in
// app/api/admin/update); unread messages are never auto-deleted, so a
// deletion request cannot vanish before the owner sees it.
export const CONTACT_KEEP_DAYS = 365;

// 朝のリマインダー (Web Push): the endpoint is deleted when the visitor
// turns it off (app/api/push DELETE), and at most 1 year after the last
// registration/refresh. The client refreshes a live subscription when
// the reminder section is shown (lib/push-reminder.ts), so an active
// subscriber is not cut off; a gone browser's endpoint expires instead
// of being kept forever.
export const PUSH_KEEP_DAYS = 365;

export function retentionCleanupSql(now: number): { sql: string; binds: number[] }[] {
  return [
    ...ugcCleanupSql(now),
    {
      sql: "DELETE FROM contacts WHERE status = 'read' AND read_at IS NOT NULL AND read_at < ?",
      binds: [now - CONTACT_KEEP_DAYS * DAY_MS],
    },
    {
      sql: "DELETE FROM push_subscriptions WHERE COALESCE(updated_at, created_at) < ?",
      binds: [now - PUSH_KEEP_DAYS * DAY_MS],
    },
  ];
}
