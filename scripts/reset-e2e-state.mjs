// Empties the E2E tests' own local database (.cloudflare/e2e-state) before a test run.
// Refuses any other folder, so the normal local database can never be deleted here.

import { rmSync } from "node:fs";
import { join, resolve } from "node:path";

const root = join(import.meta.dirname, "..");
const target = resolve(root, process.env.KOI_STATE_DIR ?? "");
if (target !== resolve(root, ".cloudflare/e2e-state")) throw new Error(`Not the E2E state folder: ${target}`);
rmSync(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
console.log("E2E database: empty");
