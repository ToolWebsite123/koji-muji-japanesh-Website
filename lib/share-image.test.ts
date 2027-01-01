import { describe, expect, it } from "vitest";
import { WALLPAPER_THEMES } from "./share-image";

describe("wallpaper themes", () => {
  it("offers six themes with unique Japanese labels", () => {
    expect(WALLPAPER_THEMES.map((t) => t.id)).toEqual(["night", "letter", "sakura", "wine", "gold", "mint"]);
    expect(new Set(WALLPAPER_THEMES.map((t) => t.label)).size).toBe(6);
  });
});
