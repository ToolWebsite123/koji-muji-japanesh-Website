import { describe, expect, it, vi } from "vitest";
import {
  isMorningHourJst,
  isValidVapidPublicKey,
  PUSH_REFRESH_AFTER_MS,
  pushAvailability,
  refreshPushSubscription,
  subscribeToMorningPush,
  unsubscribeFromPush,
  urlBase64ToUint8Array,
  type PushDeps,
  type PushSubscriptionLike,
} from "./push-reminder";

// A well-formed (but throwaway) VAPID public key: 0x04 + 64 bytes, base64url
const VALID_KEY = Buffer.from([0x04, ...Array.from({ length: 64 }, (_, i) => i + 1)]).toString("base64url");

function fakeSubscription(): PushSubscriptionLike & { unsubscribe: ReturnType<typeof vi.fn> } {
  return {
    endpoint: "https://push.example/sub/1",
    toJSON: () => ({ endpoint: "https://push.example/sub/1", keys: { p256dh: "x", auth: "y" } }),
    unsubscribe: vi.fn(async () => true),
  };
}

function fakeDeps(over: Partial<PushDeps> = {}): PushDeps & {
  subscribe: ReturnType<typeof vi.fn>;
  fetchFn: ReturnType<typeof vi.fn>;
  requestPermission: ReturnType<typeof vi.fn>;
} {
  const sub = fakeSubscription();
  const subscribe = vi.fn(async () => sub);
  const fetchFn = vi.fn(async () => new Response("{}", { status: 201 }));
  const requestPermission = vi.fn(async () => "granted" as NotificationPermission);
  return {
    supported: true,
    secureContext: true,
    permission: "default",
    requestPermission,
    getRegistration: async () => ({ pushManager: { subscribe, getSubscription: async () => sub } }),
    fetchFn: fetchFn as unknown as typeof fetch,
    saveHour: vi.fn(),
    clearHour: vi.fn(),
    subscribe,
    // expose the mocks under their dep names too
    ...over,
  } as PushDeps & {
    subscribe: ReturnType<typeof vi.fn>;
    fetchFn: ReturnType<typeof vi.fn>;
    requestPermission: ReturnType<typeof vi.fn>;
  };
}

describe("push reminder: keys and hours", () => {
  it("accepts only morning hours (never night)", () => {
    expect([7, 8, 9].every(isMorningHourJst)).toBe(true);
    expect([0, 6, 10, 12, 21, 22, 23, "8", null].some(isMorningHourJst)).toBe(false);
  });

  it("validates the VAPID public key shape", () => {
    expect(isValidVapidPublicKey(VALID_KEY)).toBe(true);
    expect(urlBase64ToUint8Array(VALID_KEY)).toHaveLength(65);
    expect(isValidVapidPublicKey(undefined)).toBe(false);
    expect(isValidVapidPublicKey("")).toBe(false);
    expect(isValidVapidPublicKey("not a key!!")).toBe(false);
    // 65 bytes but not an uncompressed point
    expect(isValidVapidPublicKey(Buffer.alloc(65, 7).toString("base64url"))).toBe(false);
    // right start, wrong length
    expect(isValidVapidPublicKey(Buffer.from([0x04, 1, 2, 3]).toString("base64url"))).toBe(false);
  });

  it("reports availability honestly, no-key first", () => {
    const base = { supported: true, secureContext: true, permission: "default" as const };
    expect(pushAvailability({ ...base, vapidPublicKey: undefined })).toBe("no-vapid-key");
    expect(pushAvailability({ ...base, vapidPublicKey: "junk" })).toBe("no-vapid-key");
    expect(pushAvailability({ ...base, vapidPublicKey: VALID_KEY, secureContext: false })).toBe("insecure");
    expect(pushAvailability({ ...base, vapidPublicKey: VALID_KEY, supported: false })).toBe("unsupported");
    expect(pushAvailability({ ...base, vapidPublicKey: VALID_KEY, permission: "denied" })).toBe("denied");
    expect(pushAvailability({ ...base, vapidPublicKey: VALID_KEY })).toBe("ready");
  });
});

describe("push reminder: subscribe", () => {
  it("succeeds only after permission + subscription + server accept", async () => {
    const deps = fakeDeps();
    const result = await subscribeToMorningPush({ vapidPublicKey: VALID_KEY, hourJst: 8, deps });
    expect(result).toEqual({ ok: true, hourJst: 8 });
    expect(deps.subscribe).toHaveBeenCalledWith(
      expect.objectContaining({ userVisibleOnly: true }),
    );
    const [, init] = deps.fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toMatchObject({ hour: 8, endpoint: "https://push.example/sub/1", keys: { p256dh: "x", auth: "y" } });
    expect(deps.saveHour).toHaveBeenCalledWith(8);
  });

  it("without a VAPID key it never asks permission or subscribes", async () => {
    const deps = fakeDeps();
    const result = await subscribeToMorningPush({ vapidPublicKey: undefined, hourJst: 8, deps });
    expect(result).toEqual({ ok: false, reason: "no-vapid-key" });
    expect(deps.requestPermission).not.toHaveBeenCalled();
    expect(deps.subscribe).not.toHaveBeenCalled();
    expect(deps.fetchFn).not.toHaveBeenCalled();
  });

  it("refuses night hours before touching the browser", async () => {
    const deps = fakeDeps();
    const result = await subscribeToMorningPush({ vapidPublicKey: VALID_KEY, hourJst: 22, deps });
    expect(result).toEqual({ ok: false, reason: "not-morning" });
    expect(deps.requestPermission).not.toHaveBeenCalled();
  });

  it("denied permission means no subscription and no success", async () => {
    const deps = fakeDeps({
      requestPermission: vi.fn(async () => "denied" as NotificationPermission),
    });
    const result = await subscribeToMorningPush({ vapidPublicKey: VALID_KEY, hourJst: 7, deps });
    expect(result).toEqual({ ok: false, reason: "denied" });
    expect(deps.subscribe).not.toHaveBeenCalled();
    expect(deps.saveHour).not.toHaveBeenCalled();
  });

  it("server refusal rolls the browser subscription back", async () => {
    const sub = fakeSubscription();
    const deps = fakeDeps({
      getRegistration: async () => ({
        pushManager: { subscribe: vi.fn(async () => sub), getSubscription: async () => sub },
      }),
      fetchFn: vi.fn(async () => new Response("no", { status: 500 })) as unknown as typeof fetch,
    });
    const result = await subscribeToMorningPush({ vapidPublicKey: VALID_KEY, hourJst: 9, deps });
    expect(result).toEqual({ ok: false, reason: "server", status: 500 });
    expect(sub.unsubscribe).toHaveBeenCalledTimes(1);
    expect(deps.saveHour).not.toHaveBeenCalled();
  });
});

describe("push reminder: unsubscribe", () => {
  it("removes locally, then tells the server", async () => {
    const sub = fakeSubscription();
    const fetchFn = vi.fn(async () => new Response("{}", { status: 200 }));
    const result = await unsubscribeFromPush({
      deps: {
        supported: true,
        getRegistration: async () => ({
          pushManager: { subscribe: vi.fn(), getSubscription: async () => sub },
        }),
        fetchFn: fetchFn as unknown as typeof fetch,
        clearHour: vi.fn(),
      },
    });
    expect(result).toEqual({ ok: true, alreadyOff: false });
    expect(sub.unsubscribe).toHaveBeenCalledTimes(1);
    const [, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.method).toBe("DELETE");
  });

  it("server failure after local removal is reported, not hidden", async () => {
    const sub = fakeSubscription();
    const result = await unsubscribeFromPush({
      deps: {
        supported: true,
        getRegistration: async () => ({
          pushManager: { subscribe: vi.fn(), getSubscription: async () => sub },
        }),
        fetchFn: vi.fn(async () => new Response("no", { status: 404 })) as unknown as typeof fetch,
        clearHour: vi.fn(),
      },
    });
    expect(result).toEqual({ ok: false, reason: "server", status: 404, localRemoved: true });
  });

  it("refresh re-registers a live subscription weekly, never unsubscribes on failure", async () => {
    const sub = fakeSubscription();
    const now = 1_800_000_000_000;
    const fetchFn = vi.fn(async () => new Response("{}", { status: 200 }));
    const saveRefreshAt = vi.fn();
    const deps = {
      supported: true,
      getRegistration: async () => ({
        pushManager: { subscribe: vi.fn(), getSubscription: async () => sub },
      }),
      fetchFn: fetchFn as unknown as typeof fetch,
      readRefreshAt: () => now - PUSH_REFRESH_AFTER_MS - 1,
      saveRefreshAt,
      now: () => now,
    };
    expect(await refreshPushSubscription({ deps })).toBe(true);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(saveRefreshAt).toHaveBeenCalledWith(now);
    expect(sub.unsubscribe).not.toHaveBeenCalled();

    // Throttled: a refresh inside the week does not call the server
    fetchFn.mockClear();
    expect(
      await refreshPushSubscription({ deps: { ...deps, readRefreshAt: () => now - 1000 } }),
    ).toBe(false);
    expect(fetchFn).not.toHaveBeenCalled();

    // Server failure: subscription stays, no refresh time saved
    saveRefreshAt.mockClear();
    const failing = {
      ...deps,
      fetchFn: vi.fn(async () => new Response("no", { status: 503 })) as unknown as typeof fetch,
    };
    expect(await refreshPushSubscription({ deps: failing })).toBe(false);
    expect(sub.unsubscribe).not.toHaveBeenCalled();
    expect(saveRefreshAt).not.toHaveBeenCalled();
  });

  it("no subscription is already off, not an error", async () => {
    const result = await unsubscribeFromPush({
      deps: {
        supported: true,
        getRegistration: async () => ({
          pushManager: { subscribe: vi.fn(), getSubscription: async () => null },
        }),
        clearHour: vi.fn(),
      },
    });
    expect(result).toEqual({ ok: true, alreadyOff: true });
  });
});
