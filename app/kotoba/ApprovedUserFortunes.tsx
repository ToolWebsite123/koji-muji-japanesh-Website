"use client";

// みんなの恋ことば section on /kotoba: newest approved user messages.
// /kotoba itself stays one prerendered, edge-cached page, so this
// section loads from GET /api/user-fortune (60 s cached server-side,
// public data only). Each card links to its own /kotoba/u<id> page,
// which is also in sitemap.xml. Plain text only; no user links.

import Link from "next/link";
import { useEffect, useState } from "react";
import KikkyoIcon from "@/components/KikkyoIcon";
import { KIKKYO_ACCENT, KIKKYO_LABEL } from "@/lib/kikkyo";
import {
  userFortuneHref,
  userFortuneLine,
  type PublicUserFortune,
} from "@/lib/user-fortune";

export default function ApprovedUserFortunes() {
  const [items, setItems] = useState<PublicUserFortune[] | null>(null);

  useEffect(() => {
    let gone = false;
    fetch("/api/user-fortune")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!gone) setItems((data as { items?: PublicUserFortune[] } | null)?.items ?? []);
      })
      .catch(() => {
        if (!gone) setItems([]);
      });
    return () => {
      gone = true;
    };
  }, []);

  return (
    <section id="minna-no-kotoba" aria-labelledby="minna-no-kotoba-heading" className="flex scroll-mt-20 flex-col gap-3">
      <h2 id="minna-no-kotoba-heading" className="text-lg font-extrabold">
        みんなの恋ことば
      </h2>
      <p className="text-sm text-muted">
        読者の方が送ってくれた言葉の中から、運営者が確認して承認したものだけを公開しています。
        <Link href="/post?tab=fortune" className="font-bold text-primary-text underline underline-offset-4">
          あなたの恋ことばも送ってみませんか
        </Link>
      </p>
      {items === null ? (
        <p className="text-sm text-muted">読み込んでいます…</p>
      ) : items.length === 0 ? (
        <p className="rounded-card border border-line bg-surface p-5 text-center text-sm text-muted">
          まだ承認された恋ことばはありません。最初の言葉を待っています。
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((f) => (
            <li key={f.id}>
              <Link
                href={userFortuneHref(f.id)}
                className="letter-paper flex h-full flex-col gap-2 rounded-card border border-line p-4 transition-shadow hover:shadow-md"
                style={{ borderTop: `4px solid ${KIKKYO_ACCENT[f.level]}` }}
              >
                <span className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-muted-2">
                  <KikkyoIcon kikkyo={f.level} className="h-4 w-4" />
                  {KIKKYO_LABEL[f.level]}
                  <span className="rounded-full bg-soft px-2 py-0.5 text-[11px] text-primary-text">承認済み</span>
                </span>
                <span className="text-base font-bold leading-relaxed">{userFortuneLine(f.body)}</span>
                <span className="text-xs text-muted">
                  {f.nickname || "ひみつ"}さんより・
                  {new Date(f.createdAt).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
