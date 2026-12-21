"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { signsVariantResult, type SignsVariant } from "@/lib/signs-variants";

// Shared check UI for the situation versions (/signs/line, /signs/shokuba),
// following the /signs SignsCheck pattern: one question at a time, progress
// bar, back button, focus moves to each new question, answers live only in
// this component's state — nothing is sent or saved.
const btn = "tap rounded-full border px-6 py-3 font-bold";

export default function SignsVariantCheck({
  idPrefix,
  variant,
  nextHref,
  nextLabel,
}: {
  idPrefix: string;
  variant: SignsVariant;
  nextHref: string;
  nextLabel: string;
}) {
  const questions = variant.questions;
  const [answers, setAnswers] = useState<(boolean | null)[]>(() => questions.map(() => null));
  const [step, setStep] = useState(0);
  const done = step >= questions.length;
  const heading = useRef<HTMLElement>(null);

  useEffect(() => {
    if (step > 0) heading.current?.focus();
  }, [step]);

  function answer(value: boolean) {
    setAnswers(answers.map((a, i) => (i === step ? value : a)));
    setStep(step + 1);
  }

  function restart() {
    setAnswers(questions.map(() => null));
    setStep(0);
  }

  if (done) {
    const yes = answers.filter((a) => a === true).length;
    const r = signsVariantResult(variant, yes);
    return (
      <div className="flex flex-col gap-5">
        <section
          aria-labelledby={`${idPrefix}-result`}
          className="flex flex-col items-center gap-3 rounded-card-lg border border-line bg-surface p-6 text-center"
        >
          <p className="text-sm text-muted">見つかったサイン</p>
          <p className="font-display text-4xl font-extrabold text-primary-text">
            {yes}
            <span className="text-lg"> / {questions.length}</span>
          </p>
          <h2
            id={`${idPrefix}-result`}
            ref={(el) => {
              heading.current = el;
            }}
            tabIndex={-1}
            className="scroll-mt-24 text-xl font-extrabold outline-none"
          >
            {r.title}
          </h2>
          <p className="text-sm leading-relaxed">{r.message}</p>
        </section>
        <section aria-labelledby={`${idPrefix}-advice`} className="flex flex-col gap-2 rounded-card bg-soft p-5">
          <h3 id={`${idPrefix}-advice`} className="font-bold text-primary-text">
            アドバイス
          </h3>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
            {r.advice.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={restart} className={`${btn} border-line bg-surface text-sm`}>
            もう一度チェック
          </button>
          <Link
            href={nextHref}
            prefetch={false}
            className={`${btn} border-primary bg-primary text-center text-sm text-white no-underline`}
          >
            {nextLabel}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section aria-labelledby={`${idPrefix}-q`} className="flex flex-col gap-5 rounded-card border border-line bg-surface p-5">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-bold text-primary-text">
          質問 {step + 1} / {questions.length}
        </p>
        <div
          role="progressbar"
          aria-label="すすみぐあい"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={step}
          className="h-2 overflow-hidden rounded-full bg-soft"
        >
          <div className="h-full bg-primary transition-all" style={{ width: `${(step / questions.length) * 100}%` }} />
        </div>
      </div>
      <div aria-live="polite">
        <p
          id={`${idPrefix}-q`}
          ref={(el) => {
            heading.current = el;
          }}
          tabIndex={-1}
          className="min-h-[3.5em] scroll-mt-24 text-lg font-bold outline-none text-balance"
        >
          {questions[step]}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => answer(true)} className={`${btn} border-primary bg-primary text-white`}>
          はい
        </button>
        <button type="button" onClick={() => answer(false)} className={`${btn} border-line bg-bg text-ink`}>
          いいえ
        </button>
      </div>
      {step > 0 && (
        <button type="button" onClick={() => setStep(step - 1)} className="tap self-start text-sm text-muted underline">
          前の質問にもどる
        </button>
      )}
    </section>
  );
}
