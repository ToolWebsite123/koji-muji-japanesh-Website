import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MARU, MINCHO } from "./share-image";

// Owner order 2026-12-21 (Group B item 7): body text is the device system
// font; the only web font is the Shippori Mincho heading subset, one file,
// total font files under 200 KB. The committed assets/fonts/ copy is what a
// fontTools-less build (Cloudflare) ships, so pin that, not public/fonts/.
describe("heading-only web font (Group B item 7)", () => {
  it("committed subset is one Shippori Mincho file under 200 KB total", () => {
    const dir = join(process.cwd(), "assets", "fonts");
    const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8")) as {
      files: string[];
    };
    expect(manifest.files).toHaveLength(1);
    expect(manifest.files[0]).toMatch(/^shippori-mincho-800\.[0-9a-f]+\.woff2$/);
    const total = manifest.files.reduce((n, f) => n + statSync(join(dir, f)).size, 0);
    expect(total).toBeLessThan(200 * 1024);
    const css = readFileSync(join(dir, "fonts.css"), "utf8");
    expect(css.match(/@font-face/g)).toHaveLength(1);
    expect(css).toContain("Shippori Mincho");
    expect(css).not.toContain("Zen Maru");
  });

  it("body stack is system-only; display stack keeps Shippori Mincho first", () => {
    const globals = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8");
    const sans = /--font-sans:([^;]+);/.exec(globals)?.[1] ?? "";
    expect(sans).toContain("Hiragino Sans");
    expect(sans).not.toContain("Zen Maru");
    expect(sans).not.toContain("Shippori");
    const display = /--font-display:([^;]+);/.exec(globals)?.[1] ?? "";
    expect(display).toContain('"Shippori Mincho"');
    // Share-image canvas follows the same rule
    expect(MARU).not.toContain("Zen Maru");
    expect(MINCHO).toContain("Shippori Mincho");
  });
});
