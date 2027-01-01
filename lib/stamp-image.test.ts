import { describe, expect, it } from "vitest";
import { STAMP_PHRASES, STAMP_SIZE, getStampPhrase, isStampPhraseId, stampFileName } from "./stamp-image";

describe("stamp phrases", () => {
  it("offers exactly six original phrases with unique ids and text", () => {
    expect(STAMP_PHRASES).toHaveLength(6);
    expect(new Set(STAMP_PHRASES.map((p) => p.id)).size).toBe(6);
    expect(new Set(STAMP_PHRASES.map((p) => p.text)).size).toBe(6);
    for (const phrase of STAMP_PHRASES) {
      expect(phrase.id).toMatch(/^[a-z-]+$/);
      expect(phrase.text.length).toBeGreaterThan(0);
      expect(phrase.text.length).toBeLessThanOrEqual(6); // fits one big line
      expect(phrase.sub.length).toBeGreaterThan(0);
      expect(phrase.sub.length).toBeLessThanOrEqual(16); // fits one sub line
    }
  });

  it("looks phrases up by id and rejects unknown ids", () => {
    for (const phrase of STAMP_PHRASES) {
      expect(isStampPhraseId(phrase.id)).toBe(true);
      expect(getStampPhrase(phrase.id)).toBe(phrase);
    }
    expect(isStampPhraseId("unknown")).toBe(false);
    expect(isStampPhraseId(null)).toBe(false);
    expect(isStampPhraseId(42)).toBe(false);
  });

  it("names the download file after the phrase, with no personal data", () => {
    expect(stampFileName("arigatou")).toBe("koikoto-stamp-arigatou.png");
    for (const phrase of STAMP_PHRASES) {
      expect(stampFileName(phrase.id)).toMatch(/^koikoto-stamp-[a-z-]+\.png$/);
    }
  });

  it("is a square share size", () => {
    expect(STAMP_SIZE).toBe(1080);
  });
});
