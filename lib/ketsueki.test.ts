import { describe, expect, it } from "vitest";
import { BLOOD_TYPES, KETSUEKI_RESULTS, ketsuekiPair, ketsuekiResult } from "./ketsueki";

describe("ketsueki", () => {
  it("covers all 10 unordered pairs exactly once", () => {
    expect(KETSUEKI_RESULTS).toHaveLength(10);
    expect(new Set(KETSUEKI_RESULTS.map((r) => r.pair)).size).toBe(10);
    for (const a of BLOOD_TYPES)
      for (const b of BLOOD_TYPES) expect(ketsuekiResult(a, b).pair).toBe(ketsuekiPair(a, b));
  });

  it("order does not change the result, no repeated text", () => {
    expect(ketsuekiResult("B", "A")).toEqual(ketsuekiResult("A", "B"));
    expect(new Set(KETSUEKI_RESULTS.map((r) => r.text)).size).toBe(10);
    expect(new Set(KETSUEKI_RESULTS.map((r) => r.title)).size).toBe(10);
  });
});
