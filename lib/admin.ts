// Server helpers for /admin and /api/admin (Step 2)

import { env } from "cloudflare:workers";
import { headers } from "next/headers";
import { adminAllowed } from "./admin-access";

const cfg = () => ({ teamDomain: env.ACCESS_TEAM_DOMAIN || undefined, aud: env.ACCESS_AUD || undefined });

export function isAdminRequest(request: Request): Promise<boolean> {
  return adminAllowed(request, cfg());
}

// For server pages: rebuild the request address from the headers
export async function isAdminPage(): Promise<boolean> {
  const h = await headers();
  const host = h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto") ?? "https";
  return adminAllowed({ url: `${proto}://${host}/admin`, headers: new Headers(h) }, cfg());
}
