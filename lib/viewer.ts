// The current visitor's user key on the server (PRD G1).
// G2 (login) will check the login session first and fall back to the anonymous cookie.

import { env } from "cloudflare:workers";
import { readAnonKey } from "./user-key";

export async function getViewerKey(cookieHeader: string | null): Promise<string | null> {
  const secret = env.COOKIE_SECRET;
  if (!secret) return null;
  return readAnonKey(cookieHeader, secret);
}
