import { describe, expect, it } from "vitest";
import { consentPayload, isValidGaId, parseConsent } from "./analytics";

describe("analytics & consent helpers (F9)", () => {
  it("parses only valid consent values", () => {
    expect(parseConsent("accepted")).toBe("accepted");
    expect(parseConsent("declined")).toBe("declined");
    expect(parseConsent("other")).toBeNull();
    expect(parseConsent(null)).toBeNull();
  });

  it("maps consent to Google Consent Mode v2 flags", () => {
    expect(consentPayload(null)).toEqual({
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    expect(consentPayload("declined").analytics_storage).toBe("denied");
    // Ad signals are always denied (no ads on this site); only
    // analytics_storage follows the choice.
    expect(consentPayload("accepted")).toEqual({
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  });

  it("validates GA4 measurement IDs", () => {
    expect(isValidGaId("G-ABC12345")).toBe(true);
    expect(isValidGaId("")).toBe(false);
    expect(isValidGaId("UA-12345-1")).toBe(false);
  });
});

