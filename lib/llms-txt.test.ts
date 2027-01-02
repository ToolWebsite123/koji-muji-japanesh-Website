import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COLUMNS } from "./columns";
import { buildLlmsTxt } from "./llms-txt";
import { INDEXED_PAGES } from "./seo-pages";

describe("llms.txt (audit H8)", () => {
  it("starts with the H1 title (llms.txt format, PageSpeed Agentic)", () => {
    expect(buildLlmsTxt({ post: 0, voice: 0 }).split("\n")[0]).toBe("# 恋ことみくじ");
  });

  // Served as a static file for speed (dynamic D1 route was 1.5-2.2 s
  // live). If this fails, regenerate public/llms.txt from
  // buildLlmsTxt({ post: 0, voice: 0 }) — never edit it by hand.
  it("public/llms.txt is exactly the generated empty-board body", () => {
    const served = readFileSync("public/llms.txt", "utf8");
    expect(served).toBe(buildLlmsTxt({ post: 0, voice: 0 }));
  });

  it("has sections and lists /guide plus every column article", () => {
    const body = buildLlmsTxt({ post: 1, voice: 1 });
    for (const section of ["## 恋みくじ・占い・診断", "## 相性診断", "## 読みもの・ガイド", "## みんなの場所", "## サイト情報"]) {
      expect(body, section).toContain(section);
    }
    expect(body).toContain("- [使い方ガイド](https://www.koimikujido-omikujido.com/guide):");
    expect(COLUMNS).toHaveLength(8);
    for (const c of COLUMNS) {
      expect(body, c.slug).toContain(`](https://www.koimikujido-omikujido.com/column/${c.slug}):`);
    }
  });

  it("lists every indexed page while both boards have a public item", () => {
    const body = buildLlmsTxt({ post: 1, voice: 1 });
    for (const p of INDEXED_PAGES) {
      if (p.path === "/") continue;
      expect(body, p.path).toContain(`https://www.koimikujido-omikujido.com${p.path})`);
    }
  });

  it("board gate: empty boards are not listed, one public item lists that board only", () => {
    const empty = buildLlmsTxt({ post: 0, voice: 0 });
    expect(empty).not.toContain("](https://www.koimikujido-omikujido.com/post):");
    expect(empty).not.toContain("](https://www.koimikujido-omikujido.com/voice):");
    // The ema wall and the kotoba list are not board-gated
    expect(empty).toContain("](https://www.koimikujido-omikujido.com/ema):");
    expect(empty).toContain("](https://www.koimikujido-omikujido.com/kotoba):");

    const postOnly = buildLlmsTxt({ post: 1, voice: 0 });
    expect(postOnly).toContain("](https://www.koimikujido-omikujido.com/post):");
    expect(postOnly).not.toContain("](https://www.koimikujido-omikujido.com/voice):");
  });
});
