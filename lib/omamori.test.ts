import { describe, expect, it } from "vitest";
import { OMAMORI_WORDS, omamoriFor } from "./omamori";

describe("おまもりの言葉", () => {
  it("12 unique words", () => {
    expect(new Set(OMAMORI_WORDS).size).toBe(OMAMORI_WORDS.length);
    expect(OMAMORI_WORDS.length).toBeGreaterThanOrEqual(10);
  });
  it("stable per result, spread across results", () => {
    expect(omamoriFor("abc123")).toBe(omamoriFor("abc123"));
    const seen = new Set(Array.from({ length: 200 }, (_, i) => omamoriFor(`slug${i}`)));
    expect(seen.size).toBe(OMAMORI_WORDS.length);
  });
});
