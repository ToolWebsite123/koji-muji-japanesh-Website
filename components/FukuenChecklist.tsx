"use client";

import { useState } from "react";
import Link from "next/link";
import { FUKUEN_QUESTIONS, fukuenResult } from "@/lib/fukuen-check";
import StraightTalkToggle from "./StraightTalkToggle";

// 復縁を考える前の振り返りチェック: browser only, answers are never sent
// or saved. No success percentages. はっきりモード (opt-in, default off)
// switches the result wording to a clearer, more direct version.
export default function FukuenChecklist() {
  const [answers, setAnswers] = useState<Record<string, string | null>>(() =>
    Object.fromEntries(FUKUEN_QUESTIONS.map((q) => [q.id, null])),
  );
  const [straight, setStraight] = useState(false);
  const [shown, setShown] = useState(false);
  const [error, setError] = useState("");
  const result = shown ? fukuenResult(answers) : null;

  function choose(qid: string, option: string) {
    setAnswers({ ...answers, [qid]: option });
    setShown(false);
    setError("");
  }

  function show() {
    if (FUKUEN_QUESTIONS.some((q) => !answers[q.id])) {
      setError("まだ答えていない質問があります。全部に答えてから押してください。");
      return;
    }
    setError("");
    setShown(true);
  }

  return (
    <div className="flex flex-col gap-4 rounded-card-lg border border-line bg-surface p-5">
      <StraightTalkToggle id="fukuen-straight" checked={straight} onChange={setStraight} />
      {FUKUEN_QUESTIONS.map((q, qi) => (
        <fieldset key={q.id} className="flex flex-col gap-2">
          <legend className="mb-1 font-bold">
            {qi + 1}. {q.text}
          </legend>
          {q.options.map((opt) => (
            <label
              key={opt.id}
              className="tap flex cursor-pointer items-center gap-3 rounded-card border border-line bg-bg px-4 py-2 text-sm leading-relaxed has-checked:border-primary has-checked:bg-soft"
            >
              <input
                type="radio"
                name={`fukuen-${q.id}`}
                checked={answers[q.id] === opt.id}
                onChange={() => choose(q.id, opt.id)}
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
        振り返りの結果を見る
      </button>
      <div aria-live="polite">
        {result ? (
          <section aria-labelledby="fukuen-check-result" className="flex flex-col gap-3 rounded-card bg-soft p-5">
            <h3 id="fukuen-check-result" className="font-display text-lg font-extrabold text-primary-text">
              {result.title}
            </h3>
            <p className="text-sm leading-relaxed">{straight ? result.straightMessage : result.message}</p>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed">
              {(straight ? result.straightAdvice : result.advice).map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            {result.id === "safety" ? (
              <p className="text-sm leading-relaxed">
                相談先は
                <Link prefetch={false} href="/disclaimer" className="font-bold text-primary-text underline underline-offset-4">
                  困ったときの相談先
                </Link>
                にまとめています。
              </p>
            ) : null}
            <p className="text-xs text-muted">
              これは気持ちを整理するための目安で、復縁できる可能性の数字ではありません。答えは送信も保存もされません。
            </p>
          </section>
        ) : null}
      </div>
    </div>
  );
}
