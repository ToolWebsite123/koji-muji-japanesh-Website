"use client";

import { useState } from "react";
import Kotori from "@/components/Kotori";

// The owner's door: one password box, no account. Japanese UI, wine/gold theme.
export default function AdminLogin() {
  const [secret, setSecret] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !secret) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret }),
      });
      if (res.ok) {
        window.location.assign("/admin");
        return;
      }
      setError(
        res.status === 429
          ? "試行回数が多すぎます。15分ほど待ってからもう一度お試しください。"
          : res.status === 401
            ? "パスワードがちがいます。もう一度確認してください。"
            : "いまは開けません。しばらく待ってからもう一度お試しください。",
      );
    } catch {
      setError("通信できませんでした。もう一度お試しください。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-[480px] flex-col items-center gap-5 px-4 py-10">
      <Kotori mood="smile" carry="letter" className="h-16 w-20" />
      <h1 className="text-center text-2xl font-extrabold">管理画面</h1>
      <form
        onSubmit={submit}
        className="flex w-full flex-col gap-4 rounded-card-lg border border-line bg-surface p-6"
      >
        <p className="text-sm text-muted">運営者専用です。パスワードを入れてください。</p>
        <label className="flex flex-col gap-2 font-bold">
          パスワード
          <input
            type="password"
            autoComplete="current-password"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            className="tap rounded-card-sm border border-field-line bg-bg px-4 py-3 font-normal text-ink"
          />
        </label>
        <p role="alert" className="min-h-5 text-sm font-bold text-error">
          {error ? `⚠ ${error}` : ""}
        </p>
        <button
          type="submit"
          disabled={busy || !secret}
          className="tap rounded-full bg-primary px-6 py-3 font-bold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
        >
          {busy ? "確認中…" : "ログイン"}
        </button>
      </form>
    </div>
  );
}
