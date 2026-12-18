"use client";

// 印刷できる恋みくじ studio: the form, the buttons and the A4 preview.
// The slips themselves are fetched from /api/print only when a sheet is made
// (or when the link already carries ?n= / ?s=), so the first /print HTML is
// light. The seed is written back into the address, so reloading or sharing
// the link prints exactly the same sheets as before.

import { useCallback, useEffect, useRef, useState } from "react";
import Kotori from "@/components/Kotori";
import { KIKKYO_LABEL } from "@/lib/kikkyo";
import { newPrintSeed, PRINT_MAX, PRINT_MIN, printSlipsPath, toPages, type PrintSlip } from "@/lib/print";

type Props = {
  // Count from the address (already kept inside 10–100 by the server)
  initialCount: number;
  // Seed from the address, when the link carries one
  initialSeed: number | null;
  // True when the address asked for a sheet (?n= or ?s=): make it at once.
  // A plain /print waits until the visitor presses 「この枚数でつくる」.
  autoLoad: boolean;
};

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ready"; n: number; seed: number; slips: PrintSlip[] }
  | { kind: "error"; n: number; seed: number };

function Slip({ s }: { s: PrintSlip }) {
  return (
    <div className="print-slip">
      <div className="print-slip-top">
        <Kotori mood="happy" carry="letter" className="print-slip-bird" />
        <p className="print-slip-title">恋みくじ</p>
        <p className="print-slip-brand">恋ことみくじ</p>
      </div>
      <p className="print-fold" aria-hidden="true">
        <span>折り線</span>
      </p>
      <div className="print-slip-body">
        <p className="print-slip-level">{KIKKYO_LABEL[s.kikkyo]}</p>
        <p className="print-slip-text">
          {s.text.map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </p>
        <p className="print-slip-next">次の一歩：{s.next}</p>
      </div>
    </div>
  );
}

export default function PrintStudio({ initialCount, initialSeed, autoLoad }: Props) {
  const [value, setValue] = useState(String(initialCount));
  const [formError, setFormError] = useState("");
  const [state, setState] = useState<State>({ kind: autoLoad ? "loading" : "idle" });
  const requestId = useRef(0);

  const generate = useCallback(async (n: number, seed: number) => {
    const id = ++requestId.current;
    setState({ kind: "loading" });
    try {
      const res = await fetch(printSlipsPath(n, seed));
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { n: number; seed: number; slips: PrintSlip[] };
      if (requestId.current !== id) return; // a newer sheet was asked for
      setState({ kind: "ready", n: data.n, seed: data.seed, slips: data.slips });
      // Same address, same sheets: reloads and shared links keep this set
      window.history.replaceState(null, "", `/print?n=${data.n}&s=${data.seed}`);
    } catch {
      if (requestId.current !== id) return;
      setState({ kind: "error", n, seed });
    }
  }, []);

  useEffect(() => {
    if (autoLoad) void generate(initialCount, initialSeed ?? newPrintSeed());
    // Only the first load: later sheets come from the buttons below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const n = Number(value);
    if (!Number.isInteger(n) || n < PRINT_MIN || n > PRINT_MAX) {
      setFormError(`枚数は${PRINT_MIN}〜${PRINT_MAX}枚のあいだで入れてね。`);
      document.getElementById("print-n")?.focus();
      return;
    }
    setFormError("");
    void generate(n, newPrintSeed());
  }

  const ready = state.kind === "ready" ? state : null;
  const pages = ready ? toPages(ready.slips) : [];

  return (
    <>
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
            aria-invalid={!!formError}
            aria-describedby={formError ? "print-n-error" : undefined}
            className="tap w-28 rounded-card-sm border border-line bg-bg px-3 text-lg"
          />
          <button
            type="submit"
            className="tap rounded-full border border-line bg-soft px-5 text-sm font-bold text-primary-text hover:bg-surface"
          >
            この枚数でつくる
          </button>
        </div>
        {formError && (
          <p id="print-n-error" role="alert" className="text-sm error-text">
            {formError}
          </p>
        )}
        <p className="text-xs text-muted">
          言葉は恋ことみくじの恋みくじからランダムに選ばれます。「別の言葉にする」で入れかえられます。
        </p>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          disabled={!ready}
          className="tap flex items-center justify-center rounded-full bg-primary px-8 font-bold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          印刷する・PDFに保存
        </button>
        <button
          type="button"
          onClick={() => void generate(ready?.n ?? initialCount, newPrintSeed())}
          disabled={state.kind === "loading"}
          className="tap flex items-center rounded-full border border-line bg-surface px-5 text-sm font-bold text-primary-text hover:bg-soft disabled:opacity-50"
        >
          別の言葉にする
        </button>
      </div>

      <p className="text-center text-sm text-muted print:hidden" aria-live="polite">
        {state.kind === "loading" && "ことりが言葉を選んでいます…"}
        {ready && `${ready.n}枚・A4 ${pages.length}ページ`}
        {state.kind === "idle" && "枚数を選んで「この枚数でつくる」を押すと、ここに印刷プレビューが出ます。"}
      </p>

      {state.kind === "error" && (
        <div role="alert" className="flex flex-col items-center gap-3 rounded-card border border-line bg-surface p-6 text-center print:hidden">
          <Kotori mood="worried" carry="letter" className="h-16 w-20" />
          <p className="text-sm text-muted">
            言葉を読みこめませんでした。
            <br />
            通信の状態を確かめて、もう一度ためしてね。
          </p>
          <button
            type="button"
            onClick={() => void generate(state.n, state.seed)}
            className="tap rounded-full border border-line bg-soft px-5 text-sm font-bold text-primary-text hover:bg-surface"
          >
            もう一度ためす
          </button>
        </div>
      )}

      {ready && (
        <div className="flex flex-col items-center gap-6 print:block" aria-label="印刷プレビュー">
          {pages.map((page, i) => (
            <section key={i} className="print-sheet" aria-label={`${i + 1}ページ目`}>
              {page.map((s, j) => (
                <Slip key={`${s.id}-${j}`} s={s} />
              ))}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
