"use client";

import { useEffect } from "react";
import ErrorScreen from "@/components/ErrorScreen";

// Shown when a page fails while rendering. The header, footer and nav stay usable.
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Only the short digest: never log user input
    console.warn("page error", error.digest ?? "");
  }, [error]);

  return (
    <>
      {/* React hoists this into <head> */}
      <title>エラーが起きました｜恋ことみくじ</title>
      <ErrorScreen
        mark="ごめんね"
        title="うまく表示できませんでした"
        actions={
          <button
            type="button"
            onClick={reset}
            className="tap inline-flex items-center rounded-full border border-primary px-8 py-3 font-bold text-primary-text transition-colors hover:bg-soft"
          >
            もう一度ためす
          </button>
        }
      >
        <p>
          一時的に調子がわるいみたいです。少し時間をおいて、もう一度ためしてみてね。
          <br />
          今日の恋みくじの結果は消えていないので、安心してください。
        </p>
      </ErrorScreen>
    </>
  );
}
