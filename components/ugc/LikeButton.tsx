"use client";

// One like per device; tap again to undo. Used by みんなの声 (わたしも欲しい) and 恋の声 (わかる).

import { useState } from "react";

export default function LikeButton({
  endpoint,
  id,
  label,
  initialLiked,
  initialCount,
  stamp = false,
}: {
  endpoint: string;
  id: number;
  label: string;
  initialLiked: boolean;
  initialCount: number;
  // Postcards (恋の声): pressing also puts a 「わかる」 postmark in the card's stamp box
  stamp?: boolean;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    // Show the change at once, then use the server's numbers
    setLiked(!liked);
    setCount(count + (liked ? -1 : 1));
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = (await res.json()) as { ok: boolean; liked?: boolean; likes?: number };
      if (data.ok && typeof data.likes === "number") {
        setLiked(!!data.liked);
        setCount(data.likes);
      } else {
        setLiked(liked);
        setCount(count);
      }
    } catch {
      setLiked(liked);
      setCount(count);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      className={`tap inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-bold transition-colors ${
        liked ? "border-primary bg-primary text-white" : "border-line bg-bg text-ink"
      }`}
    >
      <span aria-hidden="true">{liked ? "♥" : "♡"}</span>
      {label}
      <span className="tabular-nums">{count}</span>
      {stamp && liked && (
        // Positioned on the postcard (the nearest positioned parent), over its stamp box
        <span
          aria-hidden="true"
          className="stamp-pop pointer-events-none absolute right-4 top-4 flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-double border-[var(--stamp-ink)] font-display text-xs font-extrabold text-[var(--stamp-ink)]"
        >
          わかる
        </span>
      )}
    </button>
  );
}
