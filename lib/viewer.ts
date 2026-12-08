// The current visitor's user key on the server (PRD G1).
// There is no login: the key is always the anonymous signed device cookie.

import { env } from "cloudflare:workers";
import { readAnonKey } from "./user-key";

export async function getViewerKey(cookieHeader: string | null): Promise<string | null> {
  const secret = env.COOKIE_SECRET;
  if (!secret) return null;
  return readAnonKey(cookieHeader, secret);
}
