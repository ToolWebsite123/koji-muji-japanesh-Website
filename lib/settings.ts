// Small per-device settings, saved in this browser only.

const STORAGE_KEY = "koikoto:settings:v1";

export type Settings = {
  // User turned animation + vibration off (PRD F3 "Animation band")
  motionOff: boolean;
};

const DEFAULT_SETTINGS: Settings = { motionOff: false };

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const o = JSON.parse(raw) as Partial<Settings>;
    return { motionOff: o.motionOff === true };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore: setting just won't be remembered
  }
}

// True when the phone's own "Reduce motion" setting is on
export function systemPrefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
