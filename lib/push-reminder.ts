// Web Push opt-in logic for the morning reminder (PRD A4).
// Rules baked in here:
// - Morning only: the only hours that can ever be chosen are 7/8/9 JST.
//   Night pushes are impossible from this client, whatever the UI does.
// - No VAPID public key = honestly disabled. Nothing pretends to work.
// - Success is reported only after permission is granted, the browser
//   subscription exists AND the server accepted it. If the server refuses,
//   the browser subscription is rolled back and the result is a failure.
//
// Server contract (app/api/push/route.ts, wired by the parent):
//   POST   /api/push  { endpoint, keys: { p256dh, auth }, hour }
//   DELETE /api/push  { endpoint }
// Without VAPID secrets the server answers 503 not_configured and stores
// nothing, which this client reports as a plain failure (with rollback).
// The public key comes from NEXT_PUBLIC_VAPID_PUBLIC_KEY at build time.
// The service worker still needs push/notificationclick handlers before
// any notification can actually be shown.

export const MORNING_HOURS_JST = [7, 8, 9] as const;
export type MorningHourJst = (typeof MORNING_HOURS_JST)[number];
export const DEFAULT_MORNING_HOUR_JST: MorningHourJst = 8;
export const PUSH_HOUR_KEY = "koikoto:push-hour:v1";
export const PUSH_REFRESH_KEY = "koikoto:push-refresh:v1";
// The server deletes a subscription at most 1 year after its last
// registration/refresh (lib/retention.ts, privacy policy §3), so a live
// subscription re-registers itself about weekly when the reminder
// section is shown. A failed refresh changes nothing on the device.
export const PUSH_REFRESH_AFTER_MS = 7 * 86_400_000;
export const DEFAULT_PUSH_ENDPOINT = "/api/push";

export function isMorningHourJst(v: unknown): v is MorningHourJst {
  return v === 7 || v === 8 || v === 9;
}

// VAPID applicationServerKey: base64url of a 65-byte uncompressed EC point
export function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(b64); // throws on characters outside the alphabet
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export function isValidVapidPublicKey(key: string | null | undefined): boolean {
  if (!key || typeof key !== "string") return false;
  try {
    const bytes = urlBase64ToUint8Array(key.trim());
    return bytes.length === 65 && bytes[0] === 0x04;
  } catch {
    return false;
  }
}

export type PushAvailability = "ready" | "no-vapid-key" | "insecure" | "unsupported" | "denied";

export function pushAvailability(input: {
  vapidPublicKey: string | null | undefined;
  supported: boolean;
  secureContext: boolean;
  permission: NotificationPermission | "unknown";
}): PushAvailability {
  // Server not configured yet is the first, most honest thing to say
  if (!isValidVapidPublicKey(input.vapidPublicKey)) return "no-vapid-key";
  if (!input.secureContext) return "insecure";
  if (!input.supported) return "unsupported";
  if (input.permission === "denied") return "denied";
  return "ready";
}

export function isPushSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function currentPushAvailability(vapidPublicKey: string | null | undefined): PushAvailability {
  return pushAvailability({
    vapidPublicKey,
    supported: isPushSupported(),
    secureContext: typeof window !== "undefined" && window.isSecureContext,
    permission: typeof Notification !== "undefined" ? Notification.permission : "unknown",
  });
}

export function readSavedHour(): MorningHourJst {
  try {
    const v = Number(localStorage.getItem(PUSH_HOUR_KEY));
    return isMorningHourJst(v) ? v : DEFAULT_MORNING_HOUR_JST;
  } catch {
    return DEFAULT_MORNING_HOUR_JST;
  }
}

function saveHour(hour: MorningHourJst) {
  try {
    localStorage.setItem(PUSH_HOUR_KEY, String(hour));
  } catch {
    // storage blocked: the subscription itself still stands
  }
}

function clearSavedHour() {
  try {
    localStorage.removeItem(PUSH_HOUR_KEY);
  } catch {
    // ignore
  }
}

// Minimal structural types so tests can inject fakes without a browser
export type PushSubscriptionLike = {
  endpoint: string;
  toJSON: () => unknown;
  unsubscribe: () => Promise<boolean>;
};
export type PushRegistrationLike = {
  pushManager: {
    subscribe: (opts: { userVisibleOnly: true; applicationServerKey: Uint8Array }) => Promise<PushSubscriptionLike>;
    getSubscription: () => Promise<PushSubscriptionLike | null>;
  };
};
export type PushDeps = {
  supported?: boolean;
  secureContext?: boolean;
  permission?: NotificationPermission;
  requestPermission?: () => Promise<NotificationPermission>;
  getRegistration?: () => Promise<PushRegistrationLike>;
  fetchFn?: typeof fetch;
  saveHour?: (hour: MorningHourJst) => void;
  clearHour?: () => void;
  readRefreshAt?: () => number;
  saveRefreshAt?: (at: number) => void;
  now?: () => number;
};

export type PushFailure =
  | "no-vapid-key"
  | "insecure"
  | "unsupported"
  | "denied"
  | "not-morning"
  | "service-worker"
  | "server"
  | "unknown";

export type PushSubscribeResult =
  | { ok: true; hourJst: MorningHourJst }
  | { ok: false; reason: PushFailure; status?: number };

export type PushUnsubscribeResult =
  | { ok: true; alreadyOff: boolean }
  | { ok: false; reason: PushFailure; status?: number; localRemoved: boolean };

// navigator.serviceWorker.ready never resolves when no worker is registered
// (e.g. dev builds, where ServiceWorker.tsx does not register), so race it
// against a timeout instead of hanging the button forever.
async function defaultRegistration(): Promise<PushRegistrationLike> {
  const ready = navigator.serviceWorker.ready as Promise<PushRegistrationLike>;
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("service worker not ready")), 5000),
  );
  return Promise.race([ready, timeout]);
}

export async function getCurrentSubscription(deps: PushDeps = {}): Promise<PushSubscriptionLike | null> {
  try {
    if (!(deps.supported ?? isPushSupported())) return null;
    const registration = await (deps.getRegistration ?? defaultRegistration)();
    return await registration.pushManager.getSubscription();
  } catch {
    return null;
  }
}

export async function subscribeToMorningPush(opts: {
  vapidPublicKey: string | null | undefined;
  hourJst: number;
  endpoint?: string;
  deps?: PushDeps;
}): Promise<PushSubscribeResult> {
  const deps = opts.deps ?? {};
  if (!isMorningHourJst(opts.hourJst)) return { ok: false, reason: "not-morning" };
  const hourJst = opts.hourJst;

  const availability = pushAvailability({
    vapidPublicKey: opts.vapidPublicKey,
    supported: deps.supported ?? isPushSupported(),
    secureContext: deps.secureContext ?? (typeof window !== "undefined" && window.isSecureContext),
    permission: deps.permission ?? (typeof Notification !== "undefined" ? Notification.permission : "unknown"),
  });
  if (availability !== "ready") return { ok: false, reason: availability };

  let permission = deps.permission ?? Notification.permission;
  if (permission !== "granted") {
    permission = await (deps.requestPermission ?? (() => Notification.requestPermission()))();
    if (permission !== "granted") return { ok: false, reason: "denied" };
  }

  let subscription: PushSubscriptionLike;
  try {
    const registration = await (deps.getRegistration ?? defaultRegistration)();
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array((opts.vapidPublicKey as string).trim()),
    });
  } catch {
    return { ok: false, reason: "service-worker" };
  }

  // Only a server-accepted subscription counts as registered
  try {
    const res = await (deps.fetchFn ?? fetch)(opts.endpoint ?? DEFAULT_PUSH_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        endpoint: subscription.endpoint,
        keys: (subscription.toJSON() as { keys?: unknown }).keys,
        hour: hourJst,
      }),
    });
    if (!res.ok) {
      await subscription.unsubscribe().catch(() => false); // roll back, no half-registration
      return { ok: false, reason: "server", status: res.status };
    }
  } catch {
    await subscription.unsubscribe().catch(() => false);
    return { ok: false, reason: "server" };
  }

  (deps.saveHour ?? saveHour)(hourJst);
  (deps.saveRefreshAt ?? saveRefreshAt)((deps.now ?? Date.now)());
  return { ok: true, hourJst };
}

function readRefreshAt(): number {
  try {
    return Number(localStorage.getItem(PUSH_REFRESH_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveRefreshAt(at: number) {
  try {
    localStorage.setItem(PUSH_REFRESH_KEY, String(at));
  } catch {
    // storage blocked: the next visit simply refreshes again
  }
}

// Re-register a live subscription so its server-side retention clock
// (1 year from last refresh) does not expire under an active subscriber.
// Throttled to about weekly; never unsubscribes on failure, unlike a
// fresh registration. Returns true only when the server accepted.
export async function refreshPushSubscription(opts: {
  endpoint?: string;
  deps?: PushDeps;
} = {}): Promise<boolean> {
  const deps = opts.deps ?? {};
  const now = (deps.now ?? Date.now)();
  if (now - (deps.readRefreshAt ?? readRefreshAt)() < PUSH_REFRESH_AFTER_MS) return false;
  const subscription = await getCurrentSubscription(deps);
  if (!subscription) return false;
  try {
    const res = await (deps.fetchFn ?? fetch)(opts.endpoint ?? DEFAULT_PUSH_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        endpoint: subscription.endpoint,
        keys: (subscription.toJSON() as { keys?: unknown }).keys,
        hour: readSavedHour(),
      }),
    });
    if (!res.ok) return false;
  } catch {
    return false;
  }
  (deps.saveRefreshAt ?? saveRefreshAt)(now);
  return true;
}

export async function unsubscribeFromPush(opts: {
  endpoint?: string;
  deps?: PushDeps;
} = {}): Promise<PushUnsubscribeResult> {
  const deps = opts.deps ?? {};
  const subscription = await getCurrentSubscription(deps);
  if (!subscription) {
    (deps.clearHour ?? clearSavedHour)();
    return { ok: true, alreadyOff: true };
  }

  // Remove it on this device first: the user asked to stop, and a broken
  // server must never trap them in a subscription they cannot leave.
  let localRemoved = false;
  try {
    localRemoved = await subscription.unsubscribe();
  } catch {
    localRemoved = false;
  }
  if (!localRemoved) return { ok: false, reason: "unknown", localRemoved: false };
  (deps.clearHour ?? clearSavedHour)();

  try {
    const res = await (deps.fetchFn ?? fetch)(opts.endpoint ?? DEFAULT_PUSH_ENDPOINT, {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ endpoint: subscription.endpoint }),
    });
    if (!res.ok) return { ok: false, reason: "server", status: res.status, localRemoved: true };
  } catch {
    return { ok: false, reason: "server", localRemoved: true };
  }
  return { ok: true, alreadyOff: false };
}
