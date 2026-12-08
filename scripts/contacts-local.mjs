// Shows お問い合わせ messages saved in the LOCAL dev database (npm run dev / preview).
// Usage: npm run contacts
// For the live site on Cloudflare, use the `cf d1 query` command instead (see F8 notes).

import { readdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const dir = join(import.meta.dirname, "..", ".cloudflare", "state", "v3", "d1", "miniflare-D1DatabaseObject");
const file = readdirSync(dir).find((f) => f.endsWith(".sqlite") && f !== "metadata.sqlite");
if (!file) {
  console.log("No local database yet. Run `npm run dev` and send a message first.");
  process.exit(0);
}

const db = new DatabaseSync(join(dir, file), { readOnly: true });
const hasTable = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'contacts'").get();
const rows = hasTable
  ? db.prepare("SELECT id, kind, name, email, message, status, created_at FROM contacts ORDER BY id DESC LIMIT 50").all()
  : [];

if (rows.length === 0) console.log("No messages.");
for (const r of rows) {
  const when = new Date(r.created_at + 9 * 3600_000).toISOString().replace("T", " ").slice(0, 16);
  console.log(`#${r.id}  ${when} JST  [${r.kind}] ${r.status}`);
  console.log(`  name: ${r.name || "-"}   email: ${r.email || "-"}`);
  console.log(`  ${String(r.message).replace(/\n/g, "\n  ")}\n`);
}
