"use client";

import "./globals.css";

// Last fallback when even the root layout fails. Must render its own <html> and <body>.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ja">
      <body className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-bg px-4 text-center font-sans text-ink">
        <title>エラーが起きました｜恋ことみくじ</title>
        <p className="font-display text-4xl font-extrabold text-primary-text">恋ことみくじ</p>
        <h1 className="text-2xl font-semibold">うまく表示できませんでした</h1>
        <p className="text-muted">少し時間をおいて、もう一度ためしてみてね。</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="tap inline-flex items-center rounded-full border border-primary px-8 py-3 font-bold text-primary-text"
          >
            もう一度ためす
          </button>
          {/* Plain <a>: a full reload is the safest way out here */}
          <a href="/" className="tap inline-flex items-center rounded-full bg-primary px-8 py-3 font-bold text-white">
            トップへ戻る
          </a>
        </div>
      </body>
    </html>
  );
}
