import type { Metadata } from "next";
import HistoryList from "./HistoryList";

// Personal page: not indexed (PRD Section 17)
export const metadata: Metadata = {
  title: "恋みくじの履歴｜恋ことみくじ",
  description: "この端末でひいた恋みくじの履歴です。",
  robots: { index: false, follow: true },
};

export default function HistoryPage() {
  return (
    <div className="mx-auto flex max-w-[480px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">恋みくじの履歴</h1>
        <p className="text-sm text-muted">この端末でひいた恋みくじを、新しい順に100件まで残しています。</p>
      </header>
      <HistoryList />
    </div>
  );
}
