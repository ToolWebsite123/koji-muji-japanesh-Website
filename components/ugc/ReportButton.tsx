"use client";

// Report a public voice / post / ema. At 3 reports it hides until the owner checks it.

import { useState } from "react";
import { REPORT_REASONS, REPORT_REASONS_KOTOBA } from "@/lib/ugc";

export default function ReportButton({ kind, id }: { kind: "voice" | "post" | "kotoba" | "ema"; id: number }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function send() {
    if (!reason) return;
    setState("sending");
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, id, reason }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") return <p className="text-xs text-muted">報告しました。ありがとう、内容を確認します。</p>;

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="tap px-2 py-1.5 text-xs text-muted underline">
        報告する
      </button>
    );
  }

  return (
    <fieldset className="flex w-full flex-col gap-2 rounded-card-sm border border-line bg-bg p-3 text-sm">
      <legend className="px-1 text-xs font-bold">報告の理由</legend>
      {(kind === "kotoba" ? REPORT_REASONS_KOTOBA : REPORT_REASONS).map((r) => (
        <label key={r.id} className="flex items-center gap-2">
          <input type="radio" name={`report-${kind}-${id}`} value={r.id} checked={reason === r.id} onChange={() => setReason(r.id)} />
          {r.label}
        </label>
      ))}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={send}
          disabled={!reason || state === "sending"}
          className="tap rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-white disabled:opacity-50"
        >
          報告を送る
        </button>
        <button type="button" onClick={() => setOpen(false)} className="tap rounded-full border border-line px-4 py-1.5 text-sm">
          やめる
        </button>
      </div>
      {state === "error" && (
        <p role="alert" className="text-xs error-text">
          送れませんでした。時間をおいてもう一度お試しください。
        </p>
      )}
    </fieldset>
  );
}
