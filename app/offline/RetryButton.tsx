"use client";

export default function RetryButton() {
  return (
    <button
      type="button"
      onClick={() => location.reload()}
      className="tap w-full rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark"
    >
      もう一度読み込む
    </button>
  );
}
