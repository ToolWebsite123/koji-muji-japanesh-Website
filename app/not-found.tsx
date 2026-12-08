import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "ページが見つかりません | 恋ことみくじ",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[480px] flex-col items-center gap-4 px-4 py-16 text-center">
      <p className="font-display text-5xl font-extrabold text-primary-text">404</p>
      <h1 className="text-2xl font-semibold">ページが見つかりません</h1>
      <p className="text-muted">
        お探しのページは移動したか、まだ準備中です。
        <br />
        トップページから恋みくじをひいてみてください。
      </p>
      <Link
        href="/"
        prefetch={false}
        className="tap mt-2 inline-flex items-center rounded-full bg-primary px-8 py-3 font-bold text-white transition-colors hover:bg-primary-dark"
      >
        トップへ戻る
      </Link>
    </div>
  );
}
