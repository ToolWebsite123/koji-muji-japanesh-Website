// Owner's check of the fortune texts.
//   npm run fortunes:review              writes fortunes-review.md with every text still waiting for a check
//   npm run fortunes:approve -- f001 f002   marks those as checked (removes `draft`)
//   npm run fortunes:approve -- all         marks everything as checked (only after reading them!)
// When nothing is a draft any more, the site itself says 「運営者が一つずつ確認しています」.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const file = join(root, "data", "fortunes.json");
const list = JSON.parse(readFileSync(file, "utf8"));
const [mode, ...ids] = process.argv.slice(2);

if (mode === "approve") {
  if (ids.length === 0) throw new Error("Give ids (f001 f002 ...) or: all");
  const unknown = ids.filter((id) => id !== "all" && !list.some((f) => f.id === id));
  if (unknown.length) throw new Error(`Unknown ids: ${unknown.join(", ")}`);
  let n = 0;
  for (const f of list) {
    if (f.draft && (ids.includes("all") || ids.includes(f.id))) {
      delete f.draft;
      n++;
    }
  }
  writeFileSync(file, `${JSON.stringify(list, null, 2)}\n`);
  console.log(`${n} approved, ${list.filter((f) => f.draft).length} still waiting.`);
} else {
  const drafts = list.filter((f) => f.draft);
  const md = drafts.map(
    (f) =>
      `## ${f.id} ${f.kikkyo} (${f.tags.status?.join(", ") ?? "everyone"})\n\n${f.text.join(" / ")}\n\n- 解説: ${(f.kaisetsu ?? []).join("")}\n- 次の一歩: ${f.next_step}\n- ラッキーアクション: ${f.action_tip}\n`,
  );
  writeFileSync(join(root, "fortunes-review.md"), `# Waiting for a check: ${drafts.length} / ${list.length}\n\n${md.join("\n")}`);
  console.log(`fortunes-review.md written (${drafts.length} of ${list.length} waiting).`);
}
