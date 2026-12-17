import type { Metadata } from "next";
import Link from "next/link";
import Kotori from "@/components/Kotori";
import RetryButton from "./RetryButton";

// Shown by the service worker when there is no connection (PRD G7)
export const metadata: Metadata = {
  title: "オフラインです｜恋ことみくじ",
  robots: { index: false, follow: false },
};

export const dynamic = "force-static";

export default function OfflinePage() {
  return (
    <div className="mx-auto flex max-w-[560px] flex-col items-center gap-6 px-4 py-12 text-center">
      <Kotori mood="worried" carry="letter" className="h-auto w-28" />
      <h1 className="text-2xl font-extrabold">いまはオフラインです</h1>
      <p className="text-muted">
        <span className="text-balance">インターネットにつながっていないようです。電波のよい場所で、もう一度お試しください。</span>
      </p>
      <RetryButton />
      <section className="flex w-full flex-col gap-3 rounded-card border border-line bg-surface p-4">
        <h2 className="font-bold">オフラインでも見られるページ</h2>
        <p className="text-sm text-muted">この端末に保存された記録は、つながっていなくても見られます。</p>
        <nav aria-label="オフラインで見られるページ" className="grid grid-cols-3 gap-2 text-sm font-bold">
          <Link href="/history" prefetch={false} className="tap rounded-card-sm bg-soft py-3">
            履歴
          </Link>
          <Link href="/collection" prefetch={false} className="tap rounded-card-sm bg-soft py-3">
            図鑑
          </Link>
          <Link href="/diary" prefetch={false} className="tap rounded-card-sm bg-soft py-3">
            恋日記
          </Link>
        </nav>
      </section>
    </div>
  );
}
