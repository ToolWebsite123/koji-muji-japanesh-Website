"use client";

import { useEffect, useRef, useState } from "react";
import Kotori from "@/components/Kotori";
import { checkNickname, NICKNAME_ERROR_TEXT } from "@/lib/ng-words";
import { charCount, NICKNAME_INPUT_MAX_LENGTH } from "@/lib/profile";
import { ELEMENT_LABEL, isValidBirthday, SOULMATE_NAME_MAX, SOULMATE_STORE, soulmateOf, type SoulmateResult } from "@/lib/soulmate";

type Person = { name: string; month: string; day: string };
const EMPTY: Person = { name: "", month: "", day: "" };

const field = "tap w-full rounded-card-sm border border-field-line bg-bg px-3";
const btn =
  "tap flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-bold text-primary-text hover:bg-soft";

function personError(p: Person): string | null {
  if (!p.name.trim()) return "ニックネームを入力してください。";
  if (charCount(p.name.trim()) > SOULMATE_NAME_MAX) return `ニックネームは${SOULMATE_NAME_MAX}文字以内で入力してください。`;
  const ng = checkNickname(p.name);
  if (ng) return NICKNAME_ERROR_TEXT[ng];
  if (!p.month || !p.day) return "誕生日（月と日）を選んでください。";
  if (!isValidBirthday({ month: Number(p.month), day: Number(p.day) })) return "その日付はありません。";
  return null;
}

function PersonFields({ id, label, value, onChange, error }: { id: string; label: string; value: Person; onChange: (p: Person) => void; error: string | null }) {
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={error ? `${id}-err` : undefined}>
      <legend className="mb-1 font-bold">{label}</legend>
      <label htmlFor={`${id}-name`} className="text-sm text-muted-2">
        ニックネーム
      </label>
      <input id={`${id}-name`} value={value.name} maxLength={NICKNAME_INPUT_MAX_LENGTH} onChange={(e) => onChange({ ...value, name: e.target.value })} className={field} autoComplete="off" />
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-sm text-muted-2">
          誕生月
          <select value={value.month} onChange={(e) => onChange({ ...value, month: e.target.value })} className={field}>
            <option value="">月</option>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}月
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-muted-2">
          誕生日
          <select value={value.day} onChange={(e) => onChange({ ...value, day: e.target.value })} className={field}>
            <option value="">日</option>
            {Array.from({ length: 31 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}日
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <p id={`${id}-err`} className="text-sm error-text">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 52;
  const len = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="h-40 w-40" role="img" aria-label={`ソウルメイト度 ${score}%`}>
      <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" className="stroke-soft" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        strokeWidth="10"
        strokeLinecap="round"
        stroke="#c99545"
        strokeDasharray={`${(len * score) / 100} ${len}`}
        transform="rotate(-90 60 60)"
        className="score-ring"
      />
      <text x="60" y="66" textAnchor="middle" className="fill-ink font-display" fontSize="28" fontWeight="800">
        {score}%
      </text>
    </svg>
  );
}

// Inputs stay in this browser only (localStorage), and can be erased with one button
export default function SoulmateApp() {
  const [a, setA] = useState<Person>(EMPTY);
  const [b, setB] = useState<Person>(EMPTY);
  const [errors, setErrors] = useState<[string | null, string | null]>([null, null]);
  const [result, setResult] = useState<{ r: SoulmateResult; names: [string, string] } | null>(null);
  const resultRef = useRef<HTMLElement>(null);

  // Show the result from its top, not wherever the form was scrolled to
  useEffect(() => {
    if (!result) return;
    resultRef.current?.scrollIntoView({ block: "start" });
    resultRef.current?.focus({ preventScroll: true });
  }, [result]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SOULMATE_STORE) ?? "null") as { a: Person; b: Person } | null;
      if (saved?.a && saved?.b) {
        setA(saved.a);
        setB(saved.b);
      }
    } catch {
      // nothing saved
    }
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: [string | null, string | null] = [personError(a), personError(b)];
    setErrors(errs);
    if (errs[0] || errs[1]) return;
    try {
      localStorage.setItem(SOULMATE_STORE, JSON.stringify({ a, b }));
    } catch {
      // not saved
    }
    const toP = (p: Person) => ({ name: p.name.trim(), birthday: { month: Number(p.month), day: Number(p.day) } });
    setResult({ r: soulmateOf(toP(a), toP(b)), names: [a.name.trim(), b.name.trim()] });
  }

  function erase() {
    try {
      localStorage.removeItem(SOULMATE_STORE);
    } catch {
      // nothing saved
    }
    setA(EMPTY);
    setB(EMPTY);
    setResult(null);
    setErrors([null, null]);
  }

  if (result) {
    const { r, names } = result;
    return (
      <div className="flex flex-col gap-5">
        <article ref={resultRef} tabIndex={-1} aria-labelledby="sm-title" className="letter-paper flex scroll-mt-20 flex-col items-center gap-4 rounded-card-lg border border-line px-6 py-8 text-center outline-none">
          <p className="text-sm text-muted-2">
            {names[0]} と {names[1]} のソウルメイト度
          </p>
          <div className="flex items-center gap-2">
            <Kotori mood="happy" className="h-14 w-16" />
            <ScoreRing score={r.score} />
            <Kotori mood="happy" flip className="h-14 w-16" />
          </div>
          <h2 id="sm-title" className="text-2xl font-extrabold">
            {r.title}
          </h2>
          <p className="text-sm">{r.message}</p>
          <p className="rounded-card border border-line bg-surface px-4 py-3 text-left text-sm">
            <span className="font-bold text-primary-text">
              {r.signs[0]}（{ELEMENT_LABEL[r.elements[0]]}）× {r.signs[1]}（{ELEMENT_LABEL[r.elements[1]]}）
            </span>
            <br />
            {r.pair}
          </p>
        </article>
        <p className="rounded-card border border-line bg-soft px-4 py-3 text-center text-sm">
          この診断は遊びです。点数は、ふたりの本当の相性や未来を決めるものではありません。
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setResult(null)} className={btn}>
            別のふたりで診断
          </button>
          <button type="button" onClick={erase} className={btn}>
            入力を消す
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5 rounded-card-lg border border-line bg-surface p-5">
      <PersonFields id="sm-a" label="あなた" value={a} onChange={setA} error={errors[0]} />
      <PersonFields id="sm-b" label="気になる人" value={b} onChange={setB} error={errors[1]} />
      <button type="submit" className="tap rounded-full bg-primary px-8 font-bold text-white hover:bg-primary-dark">
        ソウルメイト度をみる
      </button>
      <p className="text-xs text-muted">
        入力した名前と誕生日は、この端末の中だけに保存されます（送信されません）。「入力を消す」でいつでも消せます。生まれた年は使いません。
      </p>
      <button type="button" onClick={erase} className={`${btn} self-center`}>
        入力を消す
      </button>
    </form>
  );
}
