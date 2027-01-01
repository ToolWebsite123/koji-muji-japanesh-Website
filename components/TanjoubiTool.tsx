"use client";

import { useEffect, useState } from "react";
import { isValidBirthday, signForBirthday, type StarSign } from "@/lib/tanjoubi";

// 誕生日占い tool (PHASE 3): month + day only, no year. The result is
// deterministic (same birthday, same result) and computed in the browser.
// The input is kept only in this browser's localStorage and can be erased.

const STORE = "koikoto-tanjoubi";

export default function TanjoubiTool() {
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [result, setResult] = useState<StarSign | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? "null") as { month: number; day: number } | null;
      if (saved && isValidBirthday(saved.month, saved.day)) {
        setMonth(String(saved.month));
        setDay(String(saved.day));
      }
    } catch {
      // A broken saved value is simply ignored.
    }
  }, []);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const m = Number(month);
    const d = Number(day);
    if (!month || !day) {
      setError("誕生日（月と日）を選んでください。");
      setResult(null);
      return;
    }
    if (!isValidBirthday(m, d)) {
      setError("その日付はありません。月と日を確かめてください。");
      setResult(null);
      return;
    }
    setError("");
    setResult(signForBirthday(m, d));
    try {
      localStorage.setItem(STORE, JSON.stringify({ month: m, day: d }));
    } catch {
      // Storage may be unavailable; the result still shows.
    }
  };

  const erase = () => {
    setMonth("");
    setDay("");
    setResult(null);
    setError("");
    try {
      localStorage.removeItem(STORE);
    } catch {
      // Nothing to erase if storage is unavailable.
    }
  };

  const selectCls =
    "min-h-12 rounded-card border border-field-line bg-bg px-4 text-lg font-bold text-ink";

  return (
    <div className="flex w-full max-w-[960px] flex-col items-center gap-5 rounded-card border border-line bg-surface p-5 md:p-8">
      <form onSubmit={submit} className="flex flex-wrap items-end justify-center gap-3">
        <label className="flex flex-col gap-1 text-left font-bold">
          月
          <select
            aria-label="誕生日の月"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className={selectCls}
          >
            <option value="">選ぶ</option>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {m}月
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-left font-bold">
          日
          <select
            aria-label="誕生日の日"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className={selectCls}
          >
            <option value="">選ぶ</option>
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {d}日
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="min-h-12 rounded-full bg-primary px-8 text-lg font-extrabold text-white"
        >
          恋の傾向を見る
        </button>
      </form>

      <p className="text-sm leading-7 text-muted">
        年は聞きません。入力はこの端末の中だけに保存され、サーバーへ送られることはありません。
        <button type="button" onClick={erase} className="ml-2 font-bold text-primary-text underline underline-offset-4">
          入力を消す
        </button>
      </p>

      <div aria-live="polite" className="w-full">
        {error ? (
          <p role="alert" className="text-center font-bold text-primary-text">
            {error}
          </p>
        ) : null}
        {result ? (
          <article className="mx-auto flex max-w-[640px] flex-col items-center gap-3 rounded-card border border-line bg-bg p-6 text-center">
            <p className="font-display font-extrabold text-primary-text">あなたの星座</p>
            <p className="font-display text-3xl font-extrabold">
              <span aria-hidden="true" className="mr-2">{result.symbol}</span>
              {result.name}
              <span className="ml-2 text-sm font-bold text-muted">
                {result.dates}・{result.elementName}の星座
              </span>
            </p>
            <p className="font-bold text-primary-text">{result.keyword}</p>
            <p className="leading-8 text-ink/90">{result.tendency}</p>
            <p className="leading-8 text-ink/90">
              <span className="font-bold text-primary-text">恋の強み：</span>
              {result.strength}
            </p>
            <p className="leading-8 text-ink/90">
              <span className="font-bold text-primary-text">気をつけたいこと：</span>
              {result.caution}
            </p>
            <p className="leading-8 text-ink/90">
              <span className="font-bold text-primary-text">恋のアドバイス：</span>
              {result.advice}
            </p>
            <p className="leading-8 text-ink/90">
              <span className="font-bold text-primary-text">今日の小さな一歩：</span>
              {result.luckyAction}
            </p>
          </article>
        ) : null}
      </div>

      <p className="text-sm leading-7 text-muted">
        誕生日占いは、楽しみながら読むやさしい目安です。星座で性格や恋の結果が決まるわけではありません。
      </p>
    </div>
  );
}
