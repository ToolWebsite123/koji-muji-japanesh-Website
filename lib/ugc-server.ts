// Server helpers shared by the みんなの声 / 恋の声 APIs.

import { env } from "cloudflare:workers";
import { anonKeyCookie, newAnonKey, readAnonKey } from "./user-key";

export function json(body: unknown, status = 200, setCookie?: string | null): Response {
  const headers = new Headers({ "Content-Type": "application/json", "Cache-Control": "no-store" });
  if (setCookie) headers.append("Set-Cookie", setCookie);
  return new Response(JSON.stringify(body), { status, headers });
}

// Posting, likes and reports must come from our own pages (blocks other sites)
export function sameOrigin(request: Request): boolean {
  return request.headers.get("Origin") === new URL(request.url).origin;
}

// The anonymous device key (kk_uid). Creates one if this device has none yet.
export async function deviceKey(request: Request): Promise<{ key: string; setCookie: string | null } | null> {
  const secret = env.COOKIE_SECRET;
  if (!secret) return null;
  const found = await readAnonKey(request.headers.get("Cookie"), secret);
  if (found) return { key: found, setCookie: null };
  const key = newAnonKey();
  const secure = new URL(request.url).protocol === "https:";
  return { key, setCookie: await anonKeyCookie(key, secret, secure) };
}
