import { describe, expect, it } from "vitest";
import { boardIndexable, filterBoardPages } from "./board-indexing";

const pages = [{ path: "/" }, { path: "/post" }, { path: "/voice" }, { path: "/faq" }];
const paths = (counts: { post: number; voice: number }) =>
  filterBoardPages(pages, counts).map((p) => p.path);

describe("board indexing (/post, /voice sitemap + noindex share one rule)", () => {
  it("empty boards are noindex and out of the sitemap list", () => {
    expect(boardIndexable(0)).toBe(false);
    expect(paths({ post: 0, voice: 0 })).toEqual(["/", "/faq"]);
  });

  it("one approved item makes that board indexable and listed again", () => {
    expect(boardIndexable(1)).toBe(true);
    expect(paths({ post: 1, voice: 0 })).toEqual(["/", "/post", "/faq"]);
    expect(paths({ post: 0, voice: 3 })).toEqual(["/", "/voice", "/faq"]);
    expect(paths({ post: 2, voice: 2 })).toEqual(["/", "/post", "/voice", "/faq"]);
  });
});
