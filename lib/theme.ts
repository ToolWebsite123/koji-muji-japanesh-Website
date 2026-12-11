// Theme preference helpers. Default is the dark (night) design for everyone (owner choice);
// a visitor can still switch to light with the toggle.
// Stored only in this browser under koikoto:theme:v1.

export const THEME_KEY = "koikoto:theme:v1";
// Browser bar color = the header bar of each theme
export const THEME_COLOR = { light: "#FBF7F0", dark: "#120709" } as const;

export type Theme = "light" | "dark";

export function parseTheme(raw: string | null | undefined): Theme | null {
  return raw === "light" || raw === "dark" ? raw : null;
}

export const DEFAULT_THEME: Theme = "dark";

export function resolveTheme(stored: Theme | null): Theme {
  return stored ?? DEFAULT_THEME;
}

export function readStoredTheme(): Theme | null {
  try {
    return parseTheme(localStorage.getItem(THEME_KEY));
  } catch {
    return null;
  }
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore: private mode / blocked storage
  }
}

export function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = THEME_COLOR[theme];
}

