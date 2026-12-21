"use client";

import { useState } from "react";
import { KATAOMOI_QUESTIONS, kataomoiResult } from "@/lib/kataomoi-check";

// 「諦めるべき？」セルフチェック: browser only, answers are never sent or
// saved. The result is a gentle reflection aid, never a verdict.
export default function KataomoiSelfCheck() {
  const [answers, setAnswers] = useState<(number | null)[]>(() => KATAOMOI_QUESTIONS.map(() => null));
  const [shown, setShown] = useState(false);
  const [error, setError] = useState("");
  const result = shown ? kataomoiResult(answers) : null;

  function choose(q: number, option: number) {
    setAnswers(answers.map((a, i) => (i === q ? option : a)));
    setShown(false);
    setError("");
  }

  function show() {
    if (answers.some((a) => a === null)) {
      setError("まだ答えていない質問があります。全部に答えてから押してください。");
      return;
    }
    setError("");
    setShown(true);
  }

  return (
    <div className="flex flex-col gap-4 rounded-card-lg border border-line bg-surface p-5">
      {KATAOMOI_QUESTIONS.map((q, qi) => (
        <fieldset key={q.id} className="flex flex-col gap-2">
          <legend className="mb-1 font-bold">
            {qi + 1}. {q.text}
          </legend>
          {q.options.map((opt, oi) => (
            <label
              key={opt.label}
              className="tap flex cursor-pointer items-center gap-3 rounded-card border border-line bg-bg px-4 py-2 text-sm leading-relaxed has-checked:border-primary has-checked:bg-soft"
            >
              <input
                type="radio"
                name={`kataomoi-${q.id}`}
                checked={answers[qi] === oi}
                onChange={() => choose(qi, oi)}
                className="h-5 w-5 shrink-0 accent-primary"
              />
              {opt.label}
            </label>
          ))}
        </fieldset>
      ))}
      {error ? (
        <p role="alert" className="text-sm font-bold text-error">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        onClick={show}
        className="tap rounded-full bg-primary px-6 py-3 font-bold text-white transition-colors hover:bg-primary-dark"
      >
        結果を見る
      </button>
      <div aria-live="polite">
        {result ? (
          <section aria-labelledby="kataomoi-check-result" className="flex flex-col gap-3 rounded-card bg-soft p-5">
            <h3 id="kataomoi-check-result" className="font-display text-lg font-extrabold text-primary-text">
              {result.title}
            </h3>
            <p className="text-sm leading-relaxed">{result.message}</p>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed">
              {result.advice.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <p className="text-xs text-muted">
              これは気持ちを整理するための目安で、答えは送信も保存もされません。決めるのは、あなたの気持ちです。
            </p>
          </section>
        ) : null}
      </div>
    </div>
  );
}
