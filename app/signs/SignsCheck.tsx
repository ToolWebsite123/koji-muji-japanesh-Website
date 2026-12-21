"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SIGN_QUESTIONS, signResult } from "@/lib/signs";
import StraightTalkToggle from "@/components/StraightTalkToggle";

const btn = "tap rounded-full border px-6 py-3 font-bold";

export default function SignsCheck() {
  // Step is separate from answers: 「前の質問にもどる」 keeps every answer,
  // and re-answering one question does not erase the later ones.
  const [answers, setAnswers] = useState<(boolean | null)[]>(() => SIGN_QUESTIONS.map(() => null));
  const [step, setStep] = useState(0);
  // はっきりモード: opt-in, default off; only changes advice wording.
  const [straight, setStraight] = useState(false);
  const done = step >= SIGN_QUESTIONS.length;

  function answer(value: boolean) {
    setAnswers(answers.map((a, i) => (i === step ? value : a)));
    setStep(step + 1);
  }

  function restart() {
    setAnswers(SIGN_QUESTIONS.map(() => null));
    setStep(0);
  }
  const heading = useRef<HTMLElement>(null);

  // Move focus to the new question / result for keyboard and screen reader users
  useEffect(() => {
    if (step > 0) heading.current?.focus();
  }, [step]);

  if (done) {
    const yes = answers.filter((a) => a === true).length;
    const r = signResult(yes);
    return (
      <div className="flex flex-col gap-5">
        <StraightTalkToggle id="signs-straight" checked={straight} onChange={setStraight} />
        <section aria-labelledby="signs-result" className="flex flex-col items-center gap-3 rounded-card-lg border border-line bg-surface p-6 text-center">
          <p className="text-sm text-muted">見つかったサイン</p>
          <p className="font-display text-4xl font-extrabold text-primary-text">
            {yes}
            <span className="text-lg"> / {SIGN_QUESTIONS.length}</span>
          </p>
          <h2 id="signs-result" ref={(el) => { heading.current = el; }} tabIndex={-1} className="scroll-mt-24 text-xl font-extrabold outline-none">
            {r.title}
          </h2>
          <p className="text-sm leading-relaxed">{r.message}</p>
        </section>
        <section aria-labelledby="signs-advice" className="flex flex-col gap-2 rounded-card bg-soft p-5">
          <h3 id="signs-advice" className="font-bold text-primary-text">
            アドバイス
          </h3>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
            {(straight ? r.straightAdvice : r.advice).map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={restart} className={`${btn} border-line bg-surface text-sm`}>
            もう一度チェック
          </button>
          <Link href="/aisho" prefetch={false} className={`${btn} border-primary bg-primary text-center text-sm text-white no-underline`}>
            相性みくじへ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <StraightTalkToggle id="signs-straight" checked={straight} onChange={setStraight} />
    <section aria-labelledby="signs-q" className="flex flex-col gap-5 rounded-card border border-line bg-surface p-5">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-bold text-primary-text">
          質問 {step + 1} / {SIGN_QUESTIONS.length}
        </p>
        <div
          role="progressbar"
          aria-label="すすみぐあい"
          aria-valuemin={0}
          aria-valuemax={SIGN_QUESTIONS.length}
          aria-valuenow={step}
          className="h-2 overflow-hidden rounded-full bg-soft"
        >
          <div className="h-full bg-primary transition-all" style={{ width: `${(step / SIGN_QUESTIONS.length) * 100}%` }} />
        </div>
      </div>
      <div aria-live="polite">
        <p id="signs-q" ref={(el) => { heading.current = el; }} tabIndex={-1} className="min-h-[3.5em] scroll-mt-24 text-lg font-bold outline-none text-balance">
          {SIGN_QUESTIONS[step]}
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
    </div>
  );
}
