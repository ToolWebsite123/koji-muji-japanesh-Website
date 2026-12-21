// Analytics & Cookie Consent helpers (PRD F9, Section 15 & Section 16).
// Never sends personal data (nickname, email, free text).

import type { Kikkyo } from "./kikkyo";

export const CONSENT_KEY = "koikoto:consent:v1";
export const TRACKED_DRAW_KEY = "koikoto:last-draw-tracked:v1";
export const OPEN_CONSENT_EVENT = "koikoto:open-consent";
// Fired after the visitor chooses, so other prompts (install card) can wait their turn
export const CONSENT_CHOSEN_EVENT = "koikoto:consent-chosen";

export type ConsentChoice = "accepted" | "declined";

export type AnalyticsEventMap = {
  draw_start: { source: "home" | "calendar" | "history" | "collection" | "result" | "not_found" | "landing" | "blog" | "kotoba" | "tools" | "season" | "shinnen" };
  // No profile fields at all here (not even status/恋の状況): the privacy
  // policy and /external promise analytics gets usage events only, never
  // what the visitor chose about their love life.
  form_submit: Record<string, never>;
  draw_complete: { kikkyo: Kikkyo; is_taian: boolean; fortune_id: string };
  reaction: { fortune_id: string; value: "hit" | "miss" };
  share_click: { channel: "line" | "x" | "insta" | "download" };
  wallpaper_download: { template: string };
  kaisetsu_open: { fortune_id: string };
  // birthday is only "yes"/"no" (whether the optional birthdays were used) — never the dates
  aisho_complete: { rank: string; birthday: "yes" | "no" };
  ugc_submit: { kind: "voice" | "post" | "kotoba" };
};

export type AnalyticsEventName = keyof AnalyticsEventMap;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function parseConsent(raw: string | null | undefined): ConsentChoice | null {
  return raw === "accepted" || raw === "declined" ? raw : null;
}

export function readConsent(): ConsentChoice | null {
  try {
    return parseConsent(localStorage.getItem(CONSENT_KEY));
  } catch {
    return null;
  }
}

export function saveConsent(choice: ConsentChoice) {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // ignore when storage is blocked
  }
}

export function isValidGaId(id: string | undefined): id is string {
  return typeof id === "string" && /^G-[A-Z0-9]{4,}$/i.test(id.trim());
}

export function consentPayload(choice: ConsentChoice | null) {
  // Only analytics follows the visitor's choice. There are no ads on this
  // site, so the ad signals are always denied, accepted or not.
  return {
    analytics_storage: choice === "accepted" ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  } as const;
}

export function ensureGtag(): (...args: unknown[]) => void {
  if (typeof window === "undefined") return () => {};
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }
  return window.gtag;
}

export function trackEvent<K extends AnalyticsEventName>(name: K, params: AnalyticsEventMap[K]) {
  if (typeof window === "undefined") return;
  const gtag = ensureGtag();
  gtag("event", name, params);
}

export function openConsentBanner() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CONSENT_EVENT));
}

