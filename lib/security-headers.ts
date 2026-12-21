// Security headers for every page and API response (applied in middleware.ts).
//
// CSP notes:
// - script-src keeps 'unsafe-inline' (assessed again Group C item 33,
//   2026-12-21; nonces/hashes are not safe here without breaking the site):
//   * Inline executable scripts in the built HTML are the theme init script
//     (app/layout.tsx, must run before paint) plus vinext's bootstrap/RSC
//     payload scripts, whose contents differ per page and per build.
//   * Nonces: vinext does stamp scripts with a nonce taken from the CSP
//     header (Next.js pattern), but public pages are prerendered once and
//     served from static assets + the Cloudflare edge cache, so a
//     per-request nonce in the header can never match the nonce (none)
//     baked into the cached HTML. Using nonces would mean rendering every
//     page per request and losing the static cache that keeps the Worker
//     inside the free-plan CPU limit.
//   * Hashes: each prerendered page would need its own CSP header listing
//     the hashes of its inline scripts (recomputed every build), and the
//     dynamic pages (/draw, /result, /post, ...) inline per-request data
//     that cannot be hashed ahead of time at all.
//   External scripts are still limited to our own origin, Turnstile and
//   Google Analytics (consent-gated); there is no 'unsafe-eval'.
// - style-src keeps 'unsafe-inline' for React inline styles.
// - img-src allows blob:/data: for the share-image previews made in the
//   browser (canvas -> object URL).
// - frame-src only Turnstile; frame-ancestors 'none' stops other sites from
//   embedding our pages (clickjacking).

export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self' https://challenges.cloudflare.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com",
  "frame-src https://challenges.cloudflare.com",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

export const SECURITY_HEADERS: Record<string, string> = {
  "Content-Security-Policy": CONTENT_SECURITY_POLICY,
  // HTTPS only for a year, subdomains included. No "preload" on purpose:
  // the real domain is not connected yet, and preload is hard to undo.
  // Browsers ignore this header over plain HTTP and on localhost, so local
  // preview/dev is unaffected.
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "X-DNS-Prefetch-Control": "off",
};
