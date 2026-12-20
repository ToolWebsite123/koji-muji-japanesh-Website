import type { Metadata } from "next";
import DiaryView from "./DiaryView";

// Personal page: stays dynamic and uncached (private, no-store), never
// prerendered or edge-cached like the public pages.
export const dynamic = "force-dynamic";

// Private page: not indexed (PRD Section 9)
export const metadata: Metadata = {
  title: "恋日記｜恋ことみくじ",
  description: "恋みくじと一緒に残した、あなただけの恋日記です。",
  robots: { index: false, follow: false },
};

export default function DiaryPage() {
  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">恋日記</h1>
        <p className="-mt-1 font-display text-sm font-bold text-primary-text">わたしへの手紙</p>
        <p className="text-sm text-muted">恋みくじの結果ページで残した気持ちとメモです。この端末の中だけに保存され、運営者も見ることはできません。</p>
      </header>
      <DiaryView />
    </div>
  );
}
