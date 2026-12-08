"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { BackupResponse } from "@/app/api/backup/route";
import type { RestoreResponse } from "@/app/api/backup/restore/route";
import DrawStartLink from "@/components/DrawStartLink";
import { OmikujiIcon } from "@/components/icons";
import {
  clearHistory,
  formatBackupCode,
  type HistoryEntry,
  importHistory,
  loadHistory,
  normalizeBackupCode,
} from "@/lib/history";
import { KIKKYO_LABEL, type Kikkyo } from "@/lib/kikkyo";
import { formatJaDate } from "@/lib/time";

const BADGE: Record<Kikkyo, string> = {
  daidaikichi: "bg-gold text-on-gold",
  daikichi: "bg-primary text-white",
  daikyo: "bg-dark-card text-white",
};

const ORDER: Kikkyo[] = ["daidaikichi", "daikichi", "daikyo"];

const secondaryBtn =
  "tap flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 py-3 text-sm font-bold text-ink transition-colors hover:bg-soft disabled:opacity-60";

export default function HistoryList() {
  // null = not loaded yet (avoids flashing the empty message)
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);

  useEffect(() => setEntries(loadHistory()), []);

  if (entries === null) {
    return <p className="py-10 text-center text-sm text-muted">読み込み中…</p>;
  }

  const counts = ORDER.map((k) => ({ k, n: entries.filter((e) => e.kikkyo === k).length }));

  return (
    <>
      {entries.length === 0 ? (
        <section className="flex flex-col items-center gap-4 rounded-card border border-line bg-surface px-6 py-10 text-center">
          <p className="font-bold">まだ履歴がありません</p>
          <p className="text-sm text-muted">恋みくじをひくと、ここに残っていきます。</p>
          <DrawStartLink
            href="/draw"
            prefetch={false}
            source="history"
            className="tap flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark"
          >
            <OmikujiIcon className="h-6 w-6" />
            恋みくじをひく
          </DrawStartLink>
        </section>
      ) : (
        <>
          <dl className="grid grid-cols-3 gap-2" aria-label="これまでの結果">
            {counts.map(({ k, n }) => (
              <div key={k} className="flex flex-col items-center gap-1 rounded-card border border-line bg-surface py-3">
                <dt className={`rounded-full px-3 font-display text-sm font-bold ${BADGE[k]}`}>{KIKKYO_LABEL[k]}</dt>
                <dd className="text-lg font-bold">
                  {n}
                  <span className="ml-0.5 text-sm font-normal text-muted">回</span>
                </dd>
              </div>
            ))}
          </dl>

          <ol className="flex flex-col gap-3">
            {entries.map((e) => (
              <li key={e.slug}>
                <Link
                  href={`/result/${e.slug}`}
                  prefetch={false}
                  className="flex items-center gap-4 rounded-card border border-line bg-surface p-4 transition-colors hover:bg-soft"
                >
                  <span
                    className={`flex h-12 w-14 shrink-0 items-center justify-center rounded-card-sm font-display text-base font-extrabold ${BADGE[e.kikkyo]}`}
                  >
                    {KIKKYO_LABEL[e.kikkyo]}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="flex items-center gap-2 text-xs text-muted-2">
                      <time dateTime={e.day}>{formatJaDate(e.day)}</time>
                      {e.taian && (
                        <span className="rounded-full bg-soft px-2 font-bold text-primary-text">大安</span>
                      )}
                    </span>
                    <span className="truncate font-display font-semibold">{e.lines.join(" ")}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </>
      )}

      <Backup entries={entries} onRestored={() => setEntries(loadHistory())} />

      {entries.length > 0 && (
        <button
          type="button"
          className="tap mx-auto text-sm text-muted underline underline-offset-4"
          onClick={() => {
            if (window.confirm("この端末の履歴をすべて消しますか？（元に戻せません）")) {
              clearHistory();
              setEntries([]);
            }
          }}
        >
          履歴をすべて消す
        </button>
      )}
    </>
  );
}

function Backup({ entries, onRestored }: { entries: HistoryEntry[]; onRestored: () => void }) {
  const [made, setMade] = useState<{ code: string; expires: string } | null>(null);
  const [makeState, setMakeState] = useState<"idle" | "busy" | "error">("idle");
  const [copied, setCopied] = useState(false);
  const [input, setInput] = useState("");
  const [restoreMsg, setRestoreMsg] = useState<{ text: string; error: boolean } | null>(null);
  const [restoring, setRestoring] = useState(false);

  async function makeCode() {
    setMakeState("busy");
    setCopied(false);
    try {
      const res = await fetch("/api/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slugs: entries.map((e) => e.slug) }),
      });
      const r = (await res.json()) as BackupResponse;
      if (!r.ok) throw new Error(r.error);
      setMade({ code: r.code, expires: r.expires });
      setMakeState("idle");
    } catch {
      setMakeState("error");
    }
  }

  async function copy() {
    if (!made) return;
    try {
      await navigator.clipboard.writeText(formatBackupCode(made.code));
      setCopied(true);
    } catch {
      // clipboard blocked: the code is on screen to write down
    }
  }

  async function restore(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = normalizeBackupCode(input);
    if (!code) {
      setRestoreMsg({ text: "コードは英数字8文字です（例：K7M2-P9QX）。", error: true });
      return;
    }
    setRestoring(true);
    setRestoreMsg(null);
    try {
      const res = await fetch("/api/backup/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const r = (await res.json()) as RestoreResponse;
      if (!r.ok) {
        setRestoreMsg({
          text:
            r.error === "not_found"
              ? "コードが見つかりません。期限切れか、入力ミスかもしれません。"
              : "うまく復元できませんでした。時間をおいてお試しください。",
          error: true,
        });
        return;
      }
      const added = importHistory(r.entries);
      onRestored();
      setInput("");
      setRestoreMsg({
        text: added > 0 ? `${added}件の履歴を追加しました。` : "新しく追加する履歴はありませんでした。",
        error: false,
      });
    } catch {
      setRestoreMsg({ text: "うまく復元できませんでした。時間をおいてお試しください。", error: true });
    } finally {
      setRestoring(false);
    }
  }

  return (
    <section aria-labelledby="backup-title" className="flex flex-col gap-4 rounded-card border border-line bg-soft p-4">
      <div className="flex flex-col gap-1">
        <h2 id="backup-title" className="font-bold">
          履歴のバックアップ
        </h2>
        <p className="text-sm text-muted">
          機種変更のときは、バックアップコードで履歴を引き継げます。コードは30日間使えます。
        </p>
      </div>

      {entries.length > 0 && (
        <div className="flex flex-col gap-2">
          {made ? (
            <div className="flex flex-col items-center gap-2 rounded-card-sm bg-surface p-4">
              <p className="text-xs text-muted">あなたのバックアップコード</p>
              <p className="font-mono text-2xl font-bold tracking-widest" aria-live="polite">
                {formatBackupCode(made.code)}
              </p>
              <p className="text-xs text-muted">有効期限：{formatJaDate(made.expires)}まで</p>
              <button type="button" onClick={copy} className={`${secondaryBtn} w-full`}>
                {copied ? "コピーしました" : "コードをコピー"}
              </button>
            </div>
          ) : (
            <button type="button" onClick={makeCode} disabled={makeState === "busy"} className={secondaryBtn}>
              {makeState === "busy" ? "作成中…" : "バックアップコードを作る"}
            </button>
          )}
          {makeState === "error" && (
            <p role="alert" className="text-sm text-primary-text">
              コードを作れませんでした。時間をおいてお試しください。
            </p>
          )}
        </div>
      )}

      <form onSubmit={restore} className="flex flex-col gap-2" noValidate>
        <label htmlFor="backup-code" className="text-sm font-bold">
          コードから復元する
        </label>
        <div className="flex gap-2">
          <input
            id="backup-code"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            placeholder="例：K7M2-P9QX"
            aria-describedby="restore-msg"
            className="tap min-w-0 flex-1 rounded-card-sm border border-line bg-surface px-4 py-3 font-mono text-base uppercase tracking-wider text-ink placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-muted"
          />
          <button type="submit" disabled={restoring} className={`${secondaryBtn} shrink-0`}>
            {restoring ? "復元中…" : "復元する"}
          </button>
        </div>
        <p
          id="restore-msg"
          role="status"
          className={`min-h-5 text-sm ${restoreMsg?.error ? "text-primary-text" : "text-muted"}`}
        >
          {restoreMsg?.text ?? ""}
        </p>
      </form>
    </section>
  );
}
