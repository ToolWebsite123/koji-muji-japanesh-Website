"use client";

import { useEffect, useState } from "react";
import { ImageIcon } from "@/components/icons";
import ImagePreview from "@/components/ImagePreview";
import LoveTypeBird from "@/components/LoveTypeBird";
import { trackEvent } from "@/lib/analytics";
import { LOVE_QUESTIONS, LOVE_TYPE_STORE, loveTypeById, loveTypeOf, type LoveType, type Side } from "@/lib/love-type";
import { makeLoveTypeImage } from "@/lib/love-type-image";

const btn =
  "tap flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-bold text-primary-text hover:bg-soft";

// 12 questions → one of 8 types. Answers never leave the device; only the type id is kept.
export default function LoveTypeApp() {
  // Step is separate from answers: 「前の質問にもどる」 keeps every answer
  const [answers, setAnswers] = useState<(Side | null)[]>(() => LOVE_QUESTIONS.map(() => null));
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<LoveType | null>(null);
  const [busy, setBusy] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [preview, setPreview] = useState<{ url: string; file: File } | null>(null);

  useEffect(() => {
    try {
      const t = loveTypeById(localStorage.getItem(LOVE_TYPE_STORE) ?? "");
      if (t) setResult(t);
    } catch {
      // storage off
    }
  }, []);

  function answer(side: Side) {
    const next = answers.map((a, i) => (i === step ? side : a));
    setAnswers(next);
    if (step < LOVE_QUESTIONS.length - 1) {
      setStep(step + 1);
      return;
    }
    const t = loveTypeOf(next as Side[]);
    try {
      localStorage.setItem(LOVE_TYPE_STORE, t.id);
    } catch {
      // not saved
    }
    setAnswers(LOVE_QUESTIONS.map(() => null));
    setStep(0);
    setResult(t);
    window.scrollTo({ top: 0 });
  }

  function restart() {
    try {
      localStorage.removeItem(LOVE_TYPE_STORE);
    } catch {
      // nothing saved
    }
    setAnswers(LOVE_QUESTIONS.map(() => null));
    setStep(0);
    setResult(null);
  }

  async function makeImage(t: LoveType) {
    setBusy(true);
    setImgError(false);
    try {
      const blob = await makeLoveTypeImage(t, loveTypeById(t.match)!.name, window.location.host);
      setPreview({ url: URL.createObjectURL(blob), file: new File([blob], "koikoto-lovetype.png", { type: "image/png" }) });
    } catch {
      setImgError(true);
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    const match = loveTypeById(result.match)!;
    return (
      <div className="flex flex-col gap-6">
        <article aria-labelledby="type-name" className="letter-paper flex flex-col items-center gap-4 rounded-card-lg border border-line px-6 py-8 text-center" style={{ borderTop: `6px solid ${result.color}` }}>
          <p className="text-sm text-muted-2">あなたの恋愛タイプは…</p>
          <LoveTypeBird type={result} />
          {/* A result label, not a section heading: <p> with the same look
              the <h2> had (display font, 1.5 line-height, balanced wrap) */}
          <p id="type-name" className="font-display text-3xl font-extrabold leading-normal text-balance">
            {result.name}
          </p>
          <p className="font-bold" style={{ color: result.color }}>
            <span className="rounded-full bg-surface px-3 py-1 text-primary-text">{result.catch}</span>
          </p>
          <p className="text-left text-sm">{result.about}</p>
        </article>

        <section aria-labelledby="type-strength" className="flex flex-col gap-2 rounded-card border border-line bg-surface p-5">
          <h3 id="type-strength" className="text-lg font-extrabold">あなたの恋のいいところ</h3>
          <ul className="flex flex-col gap-1 text-sm">
            {result.strengths.map((s) => (
              <li key={s}>♡ {s}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="type-advice" className="flex flex-col gap-2 rounded-card border border-line bg-soft p-5">
          <h3 id="type-advice" className="text-lg font-extrabold">ことりからのひとこと</h3>
          <p className="text-sm">{result.advice}</p>
        </section>

        <section aria-labelledby="type-match" className="flex items-center gap-4 rounded-card border border-line bg-surface p-5">
          <LoveTypeBird type={match} className="h-20 w-20 shrink-0" />
          <div>
            <h3 id="type-match" className="text-sm font-bold text-muted-2">相性のいいタイプ</h3>
            <p className="text-lg font-extrabold">{match.name}</p>
            <p className="text-sm text-muted">{match.catch}</p>
          </div>
        </section>

        <section aria-labelledby="type-share" className="flex flex-col gap-3">
          <h3 id="type-share" className="text-center font-bold">結果を画像にする</h3>
          <button type="button" onClick={() => makeImage(result)} disabled={busy} className={btn}>
            <ImageIcon className="h-5 w-5 text-primary" />
            {busy ? "作成中…" : "シェア用の画像を作る"}
          </button>
          <p role="status" className="min-h-5 text-center text-sm text-primary-text">
            {imgError ? "画像を作れませんでした。もう一度お試しください。" : ""}
          </p>
        </section>

        <button type="button" onClick={restart} className={btn}>
          もう一度診断する
        </button>
        <p className="text-center text-xs text-muted">答えはこの端末の中だけで使われ、どこにも送られません。</p>

        {preview && (
          <ImagePreview
            title="恋愛タイプの画像"
            url={preview.url}
            file={preview.file}
            onClose={() => {
              URL.revokeObjectURL(preview.url);
              setPreview(null);
            }}
            onSaved={() => trackEvent("share_click", { channel: "download" })}
          />
        )}
      </div>
    );
  }

  const i = step;
  const q = LOVE_QUESTIONS[i];
  return (
    <section aria-labelledby="q-text" className="flex flex-col gap-5 rounded-card-lg border border-line bg-surface p-6">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-bold text-muted-2" aria-live="polite">
          質問 {i + 1} / {LOVE_QUESTIONS.length}
        </p>
        <div className="h-2 overflow-hidden rounded-full bg-soft" aria-hidden="true">
          <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${(i / LOVE_QUESTIONS.length) * 100}%` }} />
        </div>
      </div>
      {/* A question label, not a section heading: <p> with the same look
          the <h2> had, announced politely like /signs (Group A item 2) */}
      <p id="q-text" aria-live="polite" className="text-xl font-extrabold">
        {q.text}
      </p>
      <div className="flex flex-col gap-3">
        {(["a", "b"] as const).map((side) => (
          <button
            key={side}
            type="button"
            onClick={() => answer(side)}
            className="tap rounded-card border border-line bg-bg px-5 py-4 text-left font-bold hover:border-primary hover:bg-soft"
          >
            {q[side]}
          </button>
        ))}
      </div>
      {i > 0 && (
        <button type="button" onClick={() => setStep(i - 1)} className="tap self-start text-sm text-primary-text underline-offset-4 hover:underline">
          前の質問にもどる
        </button>
      )}
    </section>
  );
}
