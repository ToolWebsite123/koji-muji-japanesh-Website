// Cloudflare Turnstile (free) — bot check for posting forms.
// Test keys are Cloudflare's public test values: they always pass. Real keys are
// set at deploy time (NEXT_PUBLIC_TURNSTILE_SITE_KEY + TURNSTILE_SECRET secret).

export const TEST_SITE_KEY = "1x00000000000000000000AA";
export const TEST_SECRET = "1x0000000000000000000000000000000AA";
export const DUMMY_TOKEN = "XXXX.DUMMY.TOKEN.XXXX";

export function turnstileSiteKey(): string {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || TEST_SITE_KEY;
}

export async function verifyTurnstile(
  token: string,
  secret: string | undefined,
  ip: string | null,
  fetcher: typeof fetch = fetch,
): Promise<boolean> {
  if (!secret || !token || token.length > 2048) return false;
  // The test secret accepts any token; skip the network call (works offline in tests)
  if (secret === TEST_SECRET) return token === DUMMY_TOKEN;
  try {
    const form = new FormData();
    form.append("secret", secret);
    form.append("response", token);
    if (ip) form.append("remoteip", ip);
    const res = await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (err) {
    console.error("turnstile verify failed", err);
    return false;
  }
}
