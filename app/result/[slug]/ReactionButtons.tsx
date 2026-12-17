"use client";

import { useState } from "react";
import { CloudIcon, HeartIcon } from "@/components/icons";
import { trackEvent } from "@/lib/analytics";

type Value = "hit" | "miss";

const OPTIONS: { value: Value; label: string; Icon: typeof HeartIcon }[] = [
  { value: "hit", label: "刺さった", Icon: HeartIcon },
  { value: "miss", label: "ピンとこない", Icon: CloudIcon },
];

export default function ReactionButtons({
  slug,
  fortuneId,
  initial,
  initialCounts,
}: {
  slug: string;
  fortuneId: string;
  initial: Value | null;
  initialCounts: { hit: number; miss: number };
}) {
  const [value, setValue] = useState<Value | null>(initial);
  const [counts, setCounts] = useState(initialCounts);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);

  async function react(next: Value) {
    if (sending || next === value) return;
    const before = value;
    setValue(next); // show the choice right away
    setSending(true);
    setError(false);
    try {
      const res = await fetch("/api/reaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, value: next }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const body = (await res.json().catch(() => null)) as { counts?: { hit: number; miss: number } } | null;
      if (body?.counts) setCounts(body.counts);
      trackEvent("reaction", { fortune_id: fortuneId, value: next });
    } catch {
      setValue(before);
      setError(true);
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-labelledby="reaction-title" className="flex flex-col items-center gap-3">
      <h2 id="reaction-title" className="text-base font-bold">
        この言葉、どうだった？
      </h2>
      <div className="grid w-full grid-cols-2 gap-3">
        {OPTIONS.map(({ value: v, label, Icon }) => {
          const selected = value === v;
          return (
            <button
              key={v}
              type="button"
              onClick={() => react(v)}
              aria-pressed={selected}
              disabled={sending}
              className={`tap flex items-center justify-center gap-2 rounded-full border px-4 py-3 font-bold transition-colors disabled:opacity-70 ${
                selected
                  ? "border-primary bg-soft text-primary-text"
                  : "border-line bg-surface text-ink hover:bg-soft"
              }`}
            >
              <Icon className={`h-5 w-5 ${selected && v === "hit" ? "fill-primary text-primary" : ""}`} />
              {label}
            </button>
          );
        })}
      </div>
      <p className="text-center text-sm text-muted">
        この言葉に「刺さった」は{counts.hit}人
        {counts.hit === 0 && value !== "hit" ? "。最初のひとりになってね" : ""}
      </p>
      <p role="status" className="min-h-5 text-center text-sm text-muted">
        {error
          ? "送信できませんでした。もう一度お試しください。"
          : value === "hit"
            ? "届いてよかった。明日もまた会いにきてね。"
            : value === "miss"
              ? "教えてくれてありがとう。もっと届く言葉を考えます。"
              : ""}
      </p>
    </section>
  );
}
