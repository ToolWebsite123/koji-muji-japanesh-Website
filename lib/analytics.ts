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
  // No relation/gender/lifeStage here: the privacy policy promises those are
  // used only to choose the fortune and are never stored or sent elsewhere.
  form_submit: { status: string };
  draw_complete: { kikkyo: Kikkyo; is_taian: boolean; fortune_id: string };
  reaction: { fortune_id: string; value: "hit" | "miss" };
  share_click: { channel: "line" | "x" | "insta" | "download" };
  wallpaper_download: { template: string };
  kaisetsu_open: { fortune_id: string };
  // birthday is only "yes"/"no" (whether the optional birthdays were used) — never the dates
  aisho_complete: { rank: string; birthday: "yes" | "no" };
  ugc_submit: { kind: "voice" | "post" };
  ad_consent: { choice: ConsentChoice };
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
  const granted = choice === "accepted" ? "granted" : "denied";
  return {
    analytics_storage: granted,
    ad_storage: granted,
    ad_user_data: granted,
    ad_personalization: granted,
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

