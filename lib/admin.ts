// Server helpers for /admin and /api/admin.
// Owner-only door: ADMIN_SECRET + signed session cookie (lib/admin-access.ts).

import { env } from "cloudflare:workers";
import { headers } from "next/headers";
import { adminAllowed, adminConfigured } from "./admin-access";

export const adminSecret = (): string | undefined => env.ADMIN_SECRET || undefined;
export const isAdminConfigured = (): boolean => adminConfigured(adminSecret());

export function isAdminRequest(request: Request): Promise<boolean> {
  return adminAllowed(request, adminSecret());
}

// For server pages: rebuild the request address from the headers
export async function isAdminPage(): Promise<boolean> {
  const h = await headers();
  const host = h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto") ?? "https";
  return adminAllowed({ url: `${proto}://${host}/admin`, headers: new Headers(h) }, adminSecret());
}
