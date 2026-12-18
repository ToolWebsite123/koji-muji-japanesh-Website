// Cache-Control for static files whose names already say when they change.
// Font pieces and OG images are content-named (a new file gets a new name),
// so browsers may keep them for a year. fonts.css keeps one name, so it is
// only kept for an hour; a glyph added by a deploy falls back to the phone's
// own font until then, never breaks. Everything else returns null and keeps
// the framework default (pages and APIs stay uncached as before).

export function staticCacheControl(pathname: string): string | null {
  if (pathname === "/fonts/fonts.css") return "public, max-age=3600";
  if (/^\/fonts\/[^/]+\.woff2$/.test(pathname)) return "public, max-age=31536000, immutable";
  if (/^\/og\/[^/]+\.png$/.test(pathname)) return "public, max-age=31536000, immutable";
  return null;
}
