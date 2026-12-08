"use client";

import { useState } from "react";
import { BookOpenIcon, ChevronDownIcon } from "@/components/icons";
import { trackEvent } from "@/lib/analytics";

type Props = {
  fortuneId: string;
  lines: string[] | undefined;
  statusGroupLabel: string | null;
  statusLine: string | null;
};

// Fallback so the meaning is never empty (every fortune should have its own)
const GENERAL = [
  "恋みくじの言葉は、今日のあなたの心にそっと置いておくためのものです。",
  "気になった一言を、今日いちにちのお守りにしてみてください。",
];

// Fortune meaning (PRD Section 8 A1). Open by default so everyone sees it; it can be folded.
export default function KaisetsuBox({ fortuneId, lines, statusGroupLabel, statusLine }: Props) {
  const [open, setOpen] = useState(true);
  const text = lines && lines.length > 0 ? lines : GENERAL;

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next) trackEvent("kaisetsu_open", { fortune_id: fortuneId });
  }

  return (
    <section aria-label="この言葉の意味" className="flex flex-col gap-3">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="kaisetsu-panel"
        className="tap flex w-full items-center justify-between gap-3 rounded-full border border-line bg-surface px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-soft"
      >
        <span className="flex items-center gap-2">
          <BookOpenIcon className="h-5 w-5 text-primary" />
          この言葉の意味
        </span>
        <ChevronDownIcon
          className={`h-5 w-5 text-muted-2 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          id="kaisetsu-panel"
          className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5 text-sm leading-relaxed text-ink"
        >
          <div className="flex flex-col gap-2">
            {text.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>

          {statusLine && statusGroupLabel && (
            <div className="rounded-card-sm bg-soft p-3.5">
              <p className="text-xs font-bold text-primary-text">「{statusGroupLabel}」のあなたへ</p>
              <p className="mt-1 text-sm text-ink">{statusLine}</p>
            </div>
          )}

          <p className="border-t border-line pt-2.5 text-xs text-muted">
            ※ 占いは楽しむためのものです。自分のペースを大切にして受け取ってくださいね。
          </p>
        </div>
      )}
    </section>
  );
}

