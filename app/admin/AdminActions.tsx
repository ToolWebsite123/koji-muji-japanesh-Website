"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { REPLY_MAX, VOICE_STAGES } from "@/lib/ugc";

type Item = {
  id: number;
  moderation: "pending" | "approved" | "rejected";
  hidden: boolean;
  stage: string | null;
  reply: string;
  reports: number;
  care: boolean;
  inPool?: boolean;
};

const btn = "tap rounded-full border border-line bg-bg px-4 py-2 text-sm font-bold disabled:opacity-50";

// Owner actions for one 恋の声 / みんなの声 item. The three main buttons
// are 公開 (approve + unhide), 非公開 (hide) and 削除 (delete); 見送り,
// 確認待ちに戻す and 報告を解除 stay as smaller secondary actions.
// みんなの声 also gets a 状況 (status) select and every item a short
// reply. IPs and device keys are never shown here.
export default function AdminActions({ kind, item }: { kind: "voice" | "post" | "kotoba" | "ema"; item: Item }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState(item.reply);
  const [error, setError] = useState("");

  async function act(action: string, extra: Record<string, string> = {}) {
    if (action === "delete" && !window.confirm("この投稿を削除しますか？")) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id: item.id, action, ...extra }),
    });
    setBusy(false);
    if (res.ok) router.refresh();
    else setError("保存できませんでした");
  }

  const isPublic = item.moderation === "approved" && !item.hidden;

  return (
    <div className="flex flex-col gap-2 border-t border-line pt-2">
      <div className="flex flex-wrap gap-2">
        {!isPublic && !item.care && (
          <button type="button" disabled={busy} onClick={() => act("approve")} className={`${btn} border-primary bg-primary text-white`}>
            公開
          </button>
        )}
        {!item.hidden && (
          <button type="button" disabled={busy} onClick={() => act("hide")} className={btn}>
            非公開
          </button>
        )}
        <button type="button" disabled={busy} onClick={() => act("delete")} className={btn}>
          削除
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {item.moderation !== "rejected" && (
          <button type="button" disabled={busy} onClick={() => act("reject")} className={btn}>
            見送り
          </button>
        )}
        {item.moderation !== "pending" && (
          <button type="button" disabled={busy} onClick={() => act("pending")} className={btn}>
            確認待ちに戻す
          </button>
        )}
        {kind === "kotoba" && (
          <button type="button" disabled={busy} onClick={() => act("clear_nickname")} className={btn}>
            ニックネームを消す
          </button>
        )}
        {kind === "kotoba" && item.moderation === "approved" && !item.hidden && (
          <button type="button" disabled={busy} onClick={() => act(item.inPool ? "pool_off" : "pool_on")} className={btn}>
            {item.inPool ? "恋みくじ採用をやめる" : "恋みくじに採用する"}
          </button>
        )}
        {item.reports > 0 && (
          <button type="button" disabled={busy} onClick={() => act("clear_reports")} className={btn}>
            報告を解除
          </button>
        )}
      </div>
      {kind === "voice" && (
        <label className="flex items-center gap-2 text-sm">
          状況
          <select
            value={item.stage ?? "open"}
            disabled={busy}
            onChange={(e) => act("stage", { stage: e.target.value })}
            className="tap rounded-card-sm border border-field-line bg-bg px-2 py-1"
          >
            {VOICE_STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      )}
      {kind !== "kotoba" && kind !== "ema" && (
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void act("reply", { reply });
        }}
      >
        <input
          aria-label={`#${item.id} への返信`}
          value={reply}
          maxLength={REPLY_MAX}
          onChange={(e) => setReply(e.target.value)}
          placeholder="ひとこと返信（公開されます）"
          className="tap min-w-0 flex-1 rounded-card-sm border border-field-line bg-bg px-3 py-1.5 text-sm"
        />
        <button type="submit" disabled={busy} className={btn}>
          返信を保存
        </button>
      </form>
      )}
      {error && (
        <p role="alert" className="text-sm error-text">
          {error}
        </p>
      )}
    </div>
  );
}
