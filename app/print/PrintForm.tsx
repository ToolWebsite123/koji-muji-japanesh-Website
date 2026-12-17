"use client";

import { useState } from "react";
import { PRINT_MAX, PRINT_MIN } from "@/lib/print";

// Count picker with a Japanese inline error (the browser's own bubble is English)
export default function PrintForm({ count }: { count: number }) {
  const [value, setValue] = useState(String(count));
  const [error, setError] = useState("");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    const n = Number(value);
    if (!Number.isInteger(n) || n < PRINT_MIN || n > PRINT_MAX) {
      e.preventDefault();
      setError(`枚数は${PRINT_MIN}〜${PRINT_MAX}枚のあいだで入れてね。`);
      document.getElementById("print-n")?.focus();
      return;
    }
    setError("");
  }

  return (
    <form
      method="get"
      action="/print"
      noValidate
      onSubmit={submit}
      className="flex w-full max-w-[210mm] flex-col gap-3 self-center rounded-card border border-line bg-surface p-5 print:hidden"
    >
      <label htmlFor="print-n" className="font-bold">
        枚数（{PRINT_MIN}〜{PRINT_MAX}枚）
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          id="print-n"
          name="n"
          type="number"
          inputMode="numeric"
          min={PRINT_MIN}
          max={PRINT_MAX}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? "print-n-error" : undefined}
          className="tap w-28 rounded-card-sm border border-line bg-bg px-3 text-lg"
        />
        <button
          type="submit"
          className="tap rounded-full border border-line bg-soft px-5 text-sm font-bold text-primary-text hover:bg-surface"
        >
          この枚数でつくる
        </button>
      </div>
      {error && (
        <p id="print-n-error" role="alert" className="text-sm error-text">
          {error}
        </p>
      )}
      <p className="text-xs text-muted">
        言葉は恋ことみくじの恋みくじからランダムに選ばれます。「別の言葉にする」で入れかえられます。
      </p>
    </form>
  );
}
