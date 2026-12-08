"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "./icons";
import { applyTheme, readStoredTheme, resolveTheme, saveTheme, systemPrefersDark, type Theme } from "@/lib/theme";

export default function ThemeToggle() {
  // null before mount so server and client HTML match (prevents hydration mismatch)
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const sync = () => {
      const next = resolveTheme(readStoredTheme(), systemPrefersDark());
      setTheme(next);
      // Sync theme-color meta tag on initial load
      const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      if (meta && document.documentElement.dataset.theme) {
        meta.content = next === "dark" ? "#1A0E1E" : "#FFF8F5";
      }
    };
    sync();

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (readStoredTheme() === null) {
        setTheme(mq.matches ? "dark" : "light");
      }
    };
    mq.addEventListener("change", onSystemChange);
    return () => mq.removeEventListener("change", onSystemChange);
  }, []);

  function toggle() {
    const current = theme ?? resolveTheme(readStoredTheme(), systemPrefersDark());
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

