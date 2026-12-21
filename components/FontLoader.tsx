"use client";

import { useEffect } from "react";

// Loads the Shippori Mincho heading subset AFTER the page is visible.
// Body text is the phone's own system font and never waits for a download;
// headings swap from the phone's mincho when the subset arrives
// (font-display: swap), so the first screen never waits (good for LCP).
export default function FontLoader() {
  useEffect(() => {
    if (document.getElementById("site-fonts")) return;
    const add = () => {
      if (document.getElementById("site-fonts")) return;
      const link = document.createElement("link");
      link.id = "site-fonts";
      link.rel = "stylesheet";
      link.href = "/fonts/fonts.css";
      document.head.appendChild(link);
    };
    // When the browser has a free moment, at the latest after 2 seconds (Safari has no idle callback)
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(add, { timeout: 2000 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(add, 200);
    return () => clearTimeout(id);
  }, []);

  return null;
}
