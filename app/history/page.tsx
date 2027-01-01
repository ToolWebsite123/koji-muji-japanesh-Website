import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenIcon, ChevronRightIcon, GridIcon } from "@/components/icons";
import HistoryList from "./HistoryList";
import MonthlyRecap from "@/components/MonthlyRecap";
import PushReminder from "@/components/PushReminder";

// Personal page: stays dynamic and uncached (private, no-store), never
// prerendered or edge-cached like the public pages.
export const dynamic = "force-dynamic";

// Personal page: not indexed (PRD Section 17)
export const metadata: Metadata = {
  title: "恋みくじの履歴｜恋ことみくじ",
  description: "この端末でひいた恋みくじの履歴です。",
  robots: { index: false, follow: true },
};

export default function HistoryPage() {
  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">恋みくじの履歴</h1>
        <p className="text-sm text-muted">この端末でひいた恋みくじを、新しい順に100件まで残しています。</p>
      </header>
      <Link
        href="/collection"
        prefetch={false}
        className="tap flex items-center gap-3 rounded-card border border-line bg-surface p-4 font-bold transition-colors hover:bg-soft"
      >
        <GridIcon className="h-6 w-6 text-primary-text" />
        <span className="flex-1">恋みくじ図鑑を見る</span>
        <ChevronRightIcon className="h-5 w-5 text-muted" />
      </Link>
      <Link
        href="/diary"
        prefetch={false}
        className="tap -mt-3 flex items-center gap-3 rounded-card border border-line bg-surface p-4 font-bold transition-colors hover:bg-soft"
      >
        <BookOpenIcon className="h-6 w-6 text-primary-text" />
        <span className="flex-1">恋日記を見る</span>
        <ChevronRightIcon className="h-5 w-5 text-muted" />
      </Link>
      <MonthlyRecap />
      <PushReminder />
      <HistoryList />
    </div>
  );
}
