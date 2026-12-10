import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FORTUNES } from "./fortunes";
import { MESSAGE_ORIGIN, messageOrigin } from "./message-origin";

const ROOT = join(import.meta.dirname, "..");

function sources(dir: string): string[] {
  return readdirSync(join(ROOT, dir), { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && /\.(tsx?|json|webmanifest)$/.test(e.name) && !e.name.includes(".test."))
    .map((e) => join(e.parentPath, e.name));
}

describe("honest wording about the messages", () => {
  it("says the owner checked them only when no fortune is a draft", () => {
    expect(messageOrigin(false)).not.toContain("確認");
    expect(messageOrigin(true)).toContain("運営者が一つずつ確認しています");
    expect(MESSAGE_ORIGIN).toBe(messageOrigin(!FORTUNES.some((f) => f.draft)));
  });

  it("no page claims the texts were written by hand or without AI", () => {
    const banned = /人の手|書き下ろ|手書き|人間が書|AIを使っていない|AIは使っていません|AI不使用/;
    for (const file of ["app", "components", "lib", "data", "public"].flatMap(sources)) {
      const hit = readFileSync(file, "utf8").match(banned);
      expect(hit?.[0], file).toBeUndefined();
    }
  });
});
