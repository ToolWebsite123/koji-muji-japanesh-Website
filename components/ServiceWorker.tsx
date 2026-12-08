"use client";

import { useEffect } from "react";

// Registers public/sw.js (PRD G7). Only in production builds: in development
// a cached page would hide code changes.
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((err: unknown) => {
      console.warn("service worker registration failed", err);
    });
  }, []);
  return null;
}
