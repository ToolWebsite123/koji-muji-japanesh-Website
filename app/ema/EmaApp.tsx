"use client";
import { useEffect, useState } from "react";
import Turnstile from "@/components/Turnstile";
import ReportButton from "@/components/ugc/ReportButton";
import { EMA_MAX, emaLength } from "@/lib/ema";

type Item = { id: number; body: string; nickname: string; created_at: number };
const ERR: Record<string, string> = {
  empty: "願いごとをもう少し書いてね。",
  too_long: `願いごとは${EMA_MAX}文字までです。`,
  nickname: "ニックネームに使えない言葉が入っています。",
  url: "URLは書けません。", email: "メールアドレスは書けません。", phone: "電話番号は書けません。",
  sns: "SNSのIDは書けません。", ng_word: "使えない言葉が入っています。",
  turnstile: "確認が終わっていません。少し待ってからもう一度。",
  daily_limit: "今日はもう3枚書きました。また明日どうぞ。",
};

export default function EmaApp({ siteKey }: { siteKey: string }) {
  const [items, setItems] = useState<Item[]>([]);
  const [body, setBody] = useState("");
  const [nickname, setNickname] = useState("");
  const [agree, setAgree] = useState(false);
  const [token, setToken] = useState("");
  const [reset, setReset] = useState(0);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/ema").then((r) => r.json()).then((raw) => { const d = raw as { ok?: boolean; items?: Item[] }; if (d.ok && d.items) setItems(d.items); }).catch(() => {});
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg("");
    try {
      const res = await fetch("/api/ema", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body, nickname, agree, token }),
      });
      const d = (await res.json()) as { ok?: boolean; care?: boolean; error?: string };
      if (d.ok) {
        setMsg(d.care ? "受け取りました。つらいときは、ひとりで抱えず相談先も見てみてね。" : "絵馬を受け取りました。運営が確認してから飾ります。");
        setBody(""); setAgree(false);
      } else setMsg(ERR[d.error ?? ""] ?? "送れませんでした。時間をおいてもう一度。");
    } catch { setMsg("送れませんでした。時間をおいてもう一度。"); }
    setBusy(false); setToken(""); setReset((n) => n + 1);
  }
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="ema-wall">
        <h2 id="ema-wall" className="mb-3 font-display text-2xl font-extrabold">飾られた絵馬</h2>
        {items.length === 0 ? (
          <p className="rounded-card border border-line bg-surface p-6 text-center text-sm text-muted">まだ絵馬は飾られていません。最初の願いごとを書いてみてね。</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((it) => (
              <li key={it.id} className="rounded-card border border-line bg-soft p-5">
                <p className="whitespace-pre-wrap break-words font-medium leading-8">{it.body}</p>
                <p className="mt-3 text-xs text-muted">{it.nickname || "ひみつ"} ・ {new Date(it.created_at).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" })}</p>
                <div className="mt-1 flex justify-end">
                  <ReportButton kind="ema" id={it.id} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="ema-write" className="rounded-card border border-line bg-surface p-5">
        <h2 id="ema-write" className="font-display text-2xl font-extrabold">絵馬を書く</h2>
        <p className="mt-2 text-sm leading-7 text-muted">願いごとは運営が確認してから飾ります。本名・学校名・連絡先は書かないでね。1日3枚まで。</p>
        <form onSubmit={submit} className="mt-4 flex flex-col gap-4">
          <label className="flex flex-col gap-1 font-bold">願いごと
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} maxLength={300}
              placeholder="例：気になる人と、もっと自然に話せますように" className="tap rounded-card-sm border border-field-line bg-bg px-4 py-3 font-normal" />
            <span className="text-right text-xs font-normal text-muted">{emaLength(body)}/{EMA_MAX}</span>
          </label>
          <label className="flex flex-col gap-1 font-bold">ニックネーム（任意）
            <input value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={40} placeholder="空らんなら「ひみつ」"
              className="tap rounded-card-sm border border-field-line bg-bg px-4 py-3 font-normal" />
          </label>
          <label className="tap flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-5 w-5 accent-primary" />
            <span>自分の言葉で書きました。確認のうえ、このサイトに飾られることに同意します。</span>
          </label>
          <Turnstile siteKey={siteKey} onToken={setToken} resetKey={reset} />
          <button type="submit" disabled={busy || !agree || !token} className="tap rounded-full bg-primary px-6 py-4 font-bold text-white disabled:opacity-50">
            {busy ? "送っています…" : "絵馬をかける"}
          </button>
          <p role="status" aria-live="polite" className="min-h-5 text-center text-sm text-primary-text">{msg}</p>
        </form>
      </section>
    </div>
  );
}
