"use client";

import { useState } from "react";
import Kotori from "@/components/Kotori";

// The owner's door: one secret, no account. Japanese UI, wine/gold theme.
export default function AdminLogin({ configured }: { configured: boolean }) {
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
        window.location.reload();
        return;
      }
      setError(
        res.status === 429
          ? "試行回数が多すぎます。しばらく待ってからもう一度お試しください。"
          : res.status === 503
            ? "管理用の秘密鍵がまだ設定されていません。"
            : "秘密鍵がちがいます。もう一度確認してください。",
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
      {configured ? (
        <form
          onSubmit={submit}
          className="flex w-full flex-col gap-4 rounded-card-lg border border-line bg-surface p-6"
        >
          <p className="text-sm text-muted">運営者専用です。管理用の秘密鍵を入れてください。</p>
          <label className="flex flex-col gap-2 font-bold">
            秘密鍵
            <input
              type="password"
              autoComplete="current-password"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              className="tap rounded-card-sm border border-line bg-bg px-4 py-3 font-normal text-ink"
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
            {busy ? "確認中…" : "開く"}
          </button>
        </form>
      ) : (
        <div className="w-full rounded-card-lg border border-line bg-surface p-6 text-sm leading-relaxed">
          <p className="font-bold">管理用の秘密鍵（ADMIN_SECRET）がまだ設定されていません。</p>
          <p className="mt-2 text-muted">
            Cloudflare の Worker 設定で、長いランダムな文字列を
            <code className="mx-1 rounded bg-soft px-1">ADMIN_SECRET</code>
            という名前のシークレットとして設定してください。設定するまで管理画面は開きません。
          </p>
        </div>
      )}
    </div>
  );
}
