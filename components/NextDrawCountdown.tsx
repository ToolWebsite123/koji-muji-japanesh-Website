"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatUntilReset } from "@/lib/time";

// Gentle redraw guidance: today's letter is today's; the next opens at 04:00 JST.
// `withLinks` adds diary/collection shortcuts (result page); home shows text only.
export default function NextDrawCountdown({ withLinks = false }: { withLinks?: boolean }) {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setLabel(formatUntilReset());
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="rounded-card border border-line bg-surface px-4 py-3 text-center">
      <p className="text-sm leading-relaxed">
        今日の恋文は、今日のあなたへの手紙です。
        <br />
        次の恋みくじは<span className="font-bold">朝4時（日本時間）</span>から
        {label ? (
          <>
            （<span className="font-bold text-primary-text">{label}</span>）
          </>
        ) : null}
        ひけます。
      </p>
      {withLinks && (
        <p className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
          <Link href="/diary" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
            恋日記に気持ちを書く
          </Link>
          <Link href="/collection" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
            図鑑を見る
          </Link>
        </p>
      )}
    </div>
  );
}
