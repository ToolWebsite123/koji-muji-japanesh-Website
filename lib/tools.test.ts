import { describe, expect, it } from "vitest";
import { TOOL_GROUPS, TOOLS } from "./tools";

describe("tools hub groups", () => {
  it("every tool is in exactly one H2 group, hrefs unique", () => {
    const grouped = TOOL_GROUPS.flatMap((g) => g.hrefs);
    expect(new Set(grouped).size).toBe(grouped.length);
    expect(new Set(grouped)).toEqual(new Set(TOOLS.map((t) => t.href)));
    expect(new Set(TOOLS.map((t) => t.href)).size).toBe(TOOLS.length);
  });
});
