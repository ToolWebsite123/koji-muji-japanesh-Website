"use client";

import { useEffect } from "react";

// Registers public/sw.js (PRD G7). Only in production builds: in development
// a cached page would hide code changes.
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      // Check for a newer worker on every visit, so a fixed worker replaces
      // an old one quickly instead of waiting for the browser's own schedule.
      .then((registration) => registration.update())
      .catch((err: unknown) => {
        console.warn("service worker registration failed", err);
      });
  }, []);
  return null;
}
