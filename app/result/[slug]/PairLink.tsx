"use client";

import { useState } from "react";

// ふたりみくじ: make a 24-hour link so one other person can see this same
// result. The pair page always hides the nickname and love status.
export default function PairLink({ slug }: { slug: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);

  async function create() {
    setBusy(true);
    setError(false);
    setCopied(false);
    try {
      const res = await fetch("/api/pair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const data = (await res.json()) as { ok?: boolean; path?: string };
      if (!res.ok || !data.ok || !data.path) throw new Error("pair failed");
      setUrl(`${window.location.origin}${data.path}`);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setError(true);
    }
  }

  return (
    <section aria-labelledby="pair-title" className="flex flex-col gap-3 rounded-card bg-soft p-5 text-center">
      <h2 id="pair-title" className="text-base font-bold">
        ふたりみくじ
      </h2>
      <p className="text-sm text-muted">
        24時間だけ開けるリンクを作って、大切な人に送れます。ふたりで同じ恋文を見られます。ニックネームは表示されません。
      </p>
      {!url ? (
        <button
          type="button"
          onClick={create}
          disabled={busy}
          className="tap mx-auto rounded-full bg-primary px-8 py-3 font-bold text-white hover:bg-primary-dark disabled:opacity-60"
        >
          {busy ? "リンクを作っています…" : "24時間リンクを作る"}
        </button>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="break-all rounded-card-sm border border-line bg-surface px-3 py-2 text-xs" data-testid="pair-url">
            {url}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={copy}
              className="tap rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-primary-dark"
            >
              {copied ? "コピーしました" : "リンクをコピー"}
            </button>
            {typeof navigator !== "undefined" && "share" in navigator && (
              <button
                type="button"
                onClick={() => navigator.share({ title: "ふたりみくじ", text: "同じ恋文をふたりで見よう。24時間だけ開けるよ。", url }).catch(() => {})}
                className="tap rounded-full border border-line bg-surface px-6 py-2.5 text-sm font-bold hover:bg-soft"
              >
                送る
              </button>
            )}
          </div>
          <p className="text-xs text-muted">このリンクは24時間で開けなくなります。知らない人には送らないでね。</p>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm error-text">
          リンクを作れませんでした。少し待って、もう一度ためしてね。
        </p>
      )}
    </section>
  );
}
