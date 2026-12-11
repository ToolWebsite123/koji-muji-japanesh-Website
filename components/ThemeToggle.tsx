"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "./icons";
import { applyTheme, readStoredTheme, resolveTheme, saveTheme, type Theme } from "@/lib/theme";

export default function ThemeToggle() {
  // null before mount so server and client HTML match (prevents hydration mismatch)
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const next = resolveTheme(readStoredTheme());
    setTheme(next);
    applyTheme(next);
  }, []);

  function toggle() {
    const current = theme ?? resolveTheme(readStoredTheme());
    const next: Theme = current === "dark" ? "light" : "dark";
    setTheme(next);
    saveTheme(next);
    applyTheme(next);
  }

  const label =
    theme === "dark" ? "ライトモードに切り替える" : "ダークモードに切り替える";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={theme === "dark"}
      title={label}
      className="tap flex items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-soft"
    >
      {theme === null ? (
        <span className="h-5 w-5" aria-hidden="true" />
      ) : theme === "dark" ? (
        <SunIcon className="h-5 w-5 text-gold" />
      ) : (
        <MoonIcon className="h-5 w-5 text-muted-2" />
      )}
    </button>
  );
}

