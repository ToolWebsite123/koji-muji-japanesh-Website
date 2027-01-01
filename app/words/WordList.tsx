"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { type LoveWord, type WordCategory, WORD_CATEGORIES } from "@/lib/words";

// Same word written differently (カタカナ/ひらがな, 全角/半角) still matches
function norm(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, "");
}

export default function WordList({ words }: { words: LoveWord[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<WordCategory | "all">("all");

  const shown = useMemo(() => {
    const n = norm(q);
    return words.filter(
      (w) => (cat === "all" || w.category === cat) && (!n || norm(`${w.word}${w.yomi}${w.meaning}`).includes(n)),
    );
  }, [words, q, cat]);

  const chip = (active: boolean) =>
    `tap rounded-full border px-3 py-1.5 text-sm font-bold ${active ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink"}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="words-q" className="text-sm font-bold">
          言葉をさがす
        </label>
        <input
          id="words-q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="例：きどく、大安"
          className="tap w-full rounded-full border border-field-line bg-surface px-4 py-3 text-base text-ink placeholder:text-muted"
        />
      </div>
      <div role="group" aria-label="カテゴリ" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")} className={chip(cat === "all")}>
          すべて
        </button>
        {WORD_CATEGORIES.map((c) => (
          <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className={chip(cat === c.id)}>
            {c.label}
          </button>
        ))}
      </div>
      <p role="status" className="text-xs text-muted">
        {shown.length}語
      </p>

      {shown.length === 0 ? (
        <p className="rounded-card border border-line bg-surface p-6 text-center text-sm text-muted">見つかりませんでした。ほかの言葉でさがしてみてね。</p>
      ) : (
        <dl aria-label="言葉の一覧" className="flex flex-col gap-3">
          {shown.map((w) => (
            <div key={w.id} id={w.id} className="flex scroll-mt-20 flex-col gap-2 rounded-card border border-line bg-surface p-4">
              <dt className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-display text-xl font-bold">{w.word}</span>
                <span className="text-xs text-muted">{w.yomi}</span>
                <span className="ml-auto rounded-full bg-soft px-2 py-0.5 text-xs">{WORD_CATEGORIES.find((c) => c.id === w.category)?.label}</span>
              </dt>
              <dd className="text-sm leading-relaxed">{w.meaning}</dd>
              <dd className="rounded-card-sm bg-soft p-3 text-sm">
                <span className="mr-1 font-bold text-primary-text">ヒント</span>
                {w.hint}
              </dd>
              {w.link && (
                <dd>
                  <Link href={w.link.href} prefetch={false} className="text-sm font-bold">
                    {w.link.label} →
                  </Link>
                </dd>
              )}
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
