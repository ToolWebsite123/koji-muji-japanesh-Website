"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const btn = "tap rounded-full border border-line bg-bg px-3 py-1.5 text-sm font-bold disabled:opacity-50";

// Owner actions for one お問い合わせ message: mark read/unread, or delete it.
export default function ContactActions({ id, status }: { id: number; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function act(action: "read" | "unread" | "delete") {
    if (action === "delete" && !window.confirm("このお問い合わせを削除しますか？")) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "contact", id, action }),
    });
    setBusy(false);
    if (res.ok) router.refresh();
    else setError("保存できませんでした");
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
      {status !== "read" ? (
        <button type="button" disabled={busy} onClick={() => act("read")} className={`${btn} border-primary text-primary-text`}>
          既読にする
        </button>
      ) : (
        <button type="button" disabled={busy} onClick={() => act("unread")} className={btn}>
          未読に戻す
        </button>
      )}
      <button type="button" disabled={busy} onClick={() => act("delete")} className={btn}>
        削除する
      </button>
      {error && (
        <p role="alert" className="text-sm error-text">
          {error}
        </p>
      )}
    </div>
  );
}
