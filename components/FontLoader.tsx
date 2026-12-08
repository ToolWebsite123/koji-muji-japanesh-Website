"use client";

import { useEffect } from "react";

// Loads the Japanese web fonts AFTER the page is visible.
// Until then the phone's own Japanese font is used (font-display: swap),
// so the first screen never waits for font files (good for LCP).
export default function FontLoader() {
  useEffect(() => {
    if (document.getElementById("site-fonts")) return;
    const link = document.createElement("link");
    link.id = "site-fonts";
    link.rel = "stylesheet";
    link.href = "/fonts/fonts.css";
    document.head.appendChild(link);
  }, []);

  return null;
}
