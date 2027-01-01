"use client";

// 相性メソッド tool (Phase D): one component for 五行 / 姓名 / 九星 / 数秘,
// switched by the `method` prop from each /aisho/<method> page.
// Inputs stay in the browser only: nothing is fetched, sent, or saved
// (no localStorage either) — the calculation in lib/aisho-methods.ts is
// pure and deterministic, so the same pair always sees the same 目安%.

import { useEffect, useRef, useState } from "react";
import { AISHO_NAME_MAX, aishoNameError, birthdayError } from "@/lib/aisho";
import {
  AISHO_METHOD_DISCLAIMER,
  aishoMethodMeta,
  aishoMethodResult,
  type AishoMethodId,
  type AishoMethodResult,
} from "@/lib/aisho-methods";
import { checkNickname, NICKNAME_ERROR_TEXT } from "@/lib/ng-words";
import { NICKNAME_INPUT_MAX_LENGTH } from "@/lib/profile";
import { fortuneDay } from "@/lib/time";

const field =
  "tap w-full rounded-card-sm border border-field-line bg-surface px-4 py-3 text-base text-ink placeholder:text-muted";

type Errors = { a?: string; b?: string };

export default function AishoMethods({ method }: { method: AishoMethodId }) {
  const meta = aishoMethodMeta(method);
  const isName = meta.inputKind === "name";
  const [valueA, setValueA] = useState("");
  const [valueB, setValueB] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<AishoMethodResult | null>(null);
  // Set after mount: the prerendered HTML must not bake in the build day
  const [today, setToday] = useState("");
  const inputARef = useRef<HTMLInputElement>(null);
  const inputBRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setToday(fortuneDay());
  }, []);

  useEffect(() => {
    if (result) resultRef.current?.focus({ preventScroll: false });
  }, [result]);

  function valueError(value: string, input: HTMLInputElement | null): string {
    if (isName) {
      const e = aishoNameError(value);
      if (e === "empty") return "名前を入れてね。ニックネームでも大丈夫です。";
      if (e === "too_long") return `${AISHO_NAME_MAX}文字以内で入れてね。`;
      const ng = checkNickname(value);
      return ng ? NICKNAME_ERROR_TEXT[ng] : "";
    }
    // A half-typed date reads as "" in the browser; badInput tells it apart
    if (input?.validity.badInput) return "生年月日を正しく入れてね。";
    if (!value) return "生年月日を入れてね。";
    const e = birthdayError(value, today || fortuneDay());
    if (e === "invalid") return "生年月日を正しく入れてね。";
    if (e === "future") return "未来の日付は入れられません。生年月日を確認してね。";
    if (e === "too_old") return "その日付は古すぎるみたい。生年月日を確認してね。";
    return "";
  }

  function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const e: Errors = {
      a: valueError(valueA, inputARef.current),
      b: valueError(valueB, inputBRef.current),
    };
    setErrors(e);
    if (e.a || e.b) {
      setResult(null);
      (e.a ? inputARef : inputBRef).current?.focus();
      return;
    }
    const person = (value: string) => (isName ? { name: value.trim() } : { birthday: value });
    setResult(aishoMethodResult(method, person(valueA), person(valueB)));
  }

  function reset() {
    setValueA("");
    setValueB("");
    setErrors({});
    setResult(null);
    inputARef.current?.focus();
  }

  const personField = (
    side: "a" | "b",
    label: string,
    value: string,
    setValue: (v: string) => void,
    ref: React.RefObject<HTMLInputElement | null>,
    error?: string,
  ) => (
    <div className="flex flex-col gap-1">
      <label htmlFor={`aisho-${method}-${side}`} className="font-bold">
        {label}
      </label>
      <input
        id={`aisho-${method}-${side}`}
        ref={ref}
        type={isName ? "text" : "date"}
        value={value}
        maxLength={isName ? NICKNAME_INPUT_MAX_LENGTH : undefined}
        max={!isName ? today || undefined : undefined}
        onChange={(ev) => setValue(ev.target.value)}
        placeholder={isName ? (side === "a" ? "例：さくら" : "例：はると") : undefined}
        autoComplete="off"
        className={field}
        aria-invalid={!!error}
        aria-describedby={error ? `aisho-${method}-${side}-error` : undefined}
      />
      {error && (
        <p id={`aisho-${method}-${side}-error`} role="alert" className="text-sm error-text">
          {error}
        </p>
      )}
    </div>
  );

  return (
    <section
      aria-labelledby={`aisho-${method}-tool`}
      className="mx-auto flex w-full max-w-[640px] flex-col gap-5 rounded-card-lg border border-line bg-surface p-6"
    >
      <h2 id={`aisho-${method}-tool`} className="text-center font-display text-lg font-extrabold">
        ふたりの{meta.inputLabel}を入れてください
      </h2>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        {personField("a", isName ? "あなたの名前" : "あなたの生年月日", valueA, setValueA, inputARef, errors.a)}
        <p aria-hidden="true" className="text-center text-2xl text-primary">
          ♡
        </p>
        {personField("b", isName ? "相手の名前" : "相手の生年月日", valueB, setValueB, inputBRef, errors.b)}
        <button type="submit" className="tap rounded-full bg-primary px-6 py-3 font-bold text-white hover:bg-primary-dark">
          {meta.name}を見る
        </button>
      </form>

      <div aria-live="polite">
        {result ? (
          <div
            ref={resultRef}
            tabIndex={-1}
            className="letter-paper flex flex-col items-center gap-3 rounded-card border border-line px-5 py-6 text-center outline-none"
          >
            <p className="text-sm font-bold text-muted">
              {result.labels[0]} × {result.labels[1]}
            </p>
            <p className="font-display text-5xl font-extrabold text-primary-text">
              {result.percent}
              <span className="text-2xl">%</span>
            </p>
            <div
              role="img"
              aria-label={`相性の目安 ${result.percent}%（${result.bandLabel}）`}
              className="h-3 w-full max-w-[320px] overflow-hidden rounded-full bg-soft"
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${result.percent}%` }} />
            </div>
            <p className="text-sm font-bold text-primary-text">
              {result.bandLabel}・{result.relationLabel}
            </p>
            <p className="font-display text-lg font-extrabold">{result.title}</p>
            <p className="text-left text-sm leading-7">{result.text}</p>
            <p className="text-sm">
              <span className="font-bold text-primary-text">小さなヒント：</span>
              {result.tip}
            </p>
            <button
              type="button"
              onClick={reset}
              className="tap mt-1 rounded-full border border-line bg-surface px-5 py-2 text-sm font-bold text-ink hover:bg-soft"
            >
              入力を消して別のふたりで見る
            </button>
          </div>
        ) : (
          <p className="text-center text-sm text-muted">
            ふたり分を入れると、{meta.shortName}で見た相性の目安%と読みものが表示されます。同じふたりなら、いつ見ても同じ結果です。
          </p>
        )}
      </div>

      <p className="text-center text-xs leading-relaxed text-muted">{AISHO_METHOD_DISCLAIMER}</p>
    </section>
  );
}
