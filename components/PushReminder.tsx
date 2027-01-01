"use client";

// Morning push reminder opt-in (PRD A4). Morning only (7/8/9 JST), never at
// night. Without a VAPID public key this shows an honest disabled state —
// it never pretends registration worked. Success text appears only after
// lib/push-reminder.ts confirms permission + subscription + server accept.
// Not wired into a page yet; the server endpoint and service-worker push
// handlers are the parent's wiring.

import { useEffect, useState } from "react";
import {
  MORNING_HOURS_JST,
  currentPushAvailability,
  getCurrentSubscription,
  readSavedHour,
  refreshPushSubscription,
  subscribeToMorningPush,
  unsubscribeFromPush,
  type MorningHourJst,
  type PushAvailability,
  type PushFailure,
} from "@/lib/push-reminder";

const FAILURE_TEXT: Record<PushFailure, string> = {
  "no-vapid-key": "通知はまだ準備中です。サーバーの設定が終わるまで登録できません。",
  insecure: "このページでは通知を使えません（安全な接続が必要です）。",
  unsupported:
    "このブラウザでは通知を使えません。iPhoneの場合は、ホーム画面に追加してから開いてみてください。",
  denied: "ブラウザで通知がブロックされています。ブラウザの設定から通知を許可すると登録できます。",
  "not-morning": "お知らせは朝7時・8時・9時だけ選べます。夜には送りません。",
  "service-worker": "通知の準備ができていません。少し待ってから、もう一度ためしてみてください。",
  server: "サーバーに登録できませんでした。登録は完了していません。時間をおいて、もう一度ためしてみてください。",
  unknown: "うまくいきませんでした。もう一度ためしてみてください。",
};

export default function PushReminder({
  vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
  endpoint,
}: {
  vapidPublicKey?: string;
  endpoint?: string;
}) {
  const [availability, setAvailability] = useState<PushAvailability | "checking">("checking");
  const [subscribed, setSubscribed] = useState(false);
  const [hour, setHour] = useState<MorningHourJst>(8);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    let alive = true;
    setHour(readSavedHour());
    setAvailability(currentPushAvailability(vapidPublicKey));
    getCurrentSubscription().then((sub) => {
      if (alive) setSubscribed(sub !== null);
      // Keep a live subscription inside its 1-year server retention
      // (throttled weekly inside refreshPushSubscription).
      if (sub) void refreshPushSubscription({ endpoint });
    });
    return () => {
      alive = false;
    };
  }, [vapidPublicKey, endpoint]);

  async function register() {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    const result = await subscribeToMorningPush({ vapidPublicKey, hourJst: hour, endpoint });
    setBusy(false);
    if (result.ok) {
      setSubscribed(true);
      setMessage({ kind: "ok", text: `登録しました。朝${result.hourJst}時にお知らせします。` });
    } else {
      setAvailability(currentPushAvailability(vapidPublicKey));
      setMessage({ kind: "error", text: FAILURE_TEXT[result.reason] });
    }
  }

  async function unregister() {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    const result = await unsubscribeFromPush({ endpoint });
    setBusy(false);
    if (result.ok) {
      setSubscribed(false);
      setMessage({ kind: "ok", text: "通知を解除しました。" });
    } else if (result.localRemoved) {
      // Device side is off; only the server cleanup could not be confirmed
      setSubscribed(false);
      setMessage({
        kind: "error",
        text: "この端末の通知は解除しました。サーバー側の削除は確認できませんでしたが、この端末にはもう届きません。",
      });
    } else {
      setMessage({ kind: "error", text: "解除できませんでした。もう一度ためしてみてください。" });
    }
  }

  const disabled = availability !== "ready" && !subscribed;

  return (
    <section
      aria-labelledby="push-reminder-title"
      className="flex w-full flex-col gap-3 rounded-card border border-line bg-surface p-4 text-left"
    >
      <h2 id="push-reminder-title" className="font-bold">
        朝のお知らせ
      </h2>
      <p className="text-sm text-muted">
        朝7時・8時・9時のどれか1回だけ、今日のおみくじをお知らせします。夜には送りません。いつでも解除できます。
      </p>

      {availability === "checking" ? (
        <p className="text-sm text-muted">確認しています…</p>
      ) : subscribed ? (
        <>
          <p className="text-sm text-ink">
            登録中です。朝{hour}時にお知らせします。
          </p>
          <button
            type="button"
            onClick={unregister}
            disabled={busy}
            className="tap rounded-full border border-line px-4 py-3 font-bold text-ink transition-colors hover:bg-soft disabled:opacity-60"
          >
            {busy ? "解除しています…" : "通知を解除する"}
          </button>
        </>
      ) : (
        <>
          <fieldset disabled={disabled || busy}>
            <legend className="mb-2 text-sm font-bold">お知らせの時間（朝だけ）</legend>
            <div className="flex gap-2" role="radiogroup" aria-label="お知らせの時間">
              {MORNING_HOURS_JST.map((h) => (
                <label
                  key={h}
                  className={`tap flex flex-1 cursor-pointer items-center justify-center rounded-full border px-3 py-2.5 text-sm font-bold transition-colors ${
                    hour === h
                      ? "border-primary bg-primary text-white"
                      : "border-line text-ink hover:bg-soft"
                  } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
                >
                  <input
                    type="radio"
                    name="push-hour"
                    value={h}
                    checked={hour === h}
                    onChange={() => setHour(h)}
                    className="sr-only"
                  />
                  朝{h}時
                </label>
              ))}
            </div>
          </fieldset>

          {disabled && (
            <p role="status" className="text-sm font-bold text-primary-text">
              {FAILURE_TEXT[availability as PushFailure]}
            </p>
          )}

          <button
            type="button"
            onClick={register}
            disabled={disabled || busy}
            aria-disabled={disabled || busy}
            className="tap rounded-full bg-primary px-4 py-3 font-bold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy
              ? "登録しています…"
              : availability === "no-vapid-key"
                ? "通知はまだ準備中です"
                : "朝のお知らせを受け取る"}
          </button>
        </>
      )}

      {message && (
        <p
          role={message.kind === "error" ? "alert" : "status"}
          className={`text-sm font-bold ${message.kind === "error" ? "text-primary-text" : "text-ink"}`}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}
