import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "koikoto-mikuji",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-07",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      // Cloudflare D1 (free). Phase 1: only the daily_stats table (counter + 大大吉 quota).
      DB: bindings.d1({ name: "koikoto-db" }),
      // Key for signing the daily-draw cookie. Local: .dev.vars file.
      // Cloudflare: set once with the secret command (never commit it).
      COOKIE_SECRET: bindings.secret(),
      // /admin (owner only): one long random secret, checked in code
      // (lib/admin-access.ts). No Cloudflare Access / Zero Trust needed.
      ADMIN_SECRET: bindings.secret(),
      // Turnstile (bot check on /voice, /post, contact). Local: Cloudflare's test secret.
      TURNSTILE_SECRET: bindings.secret(),
    },
  }),
});
