"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadDiary, type Mood, MOODS, NOTE_MAX, saveDiary, setEntry } from "@/lib/diary";

// 恋日記 (PRD G6): one line + mood for this fortune day. Saved only on this device.
export default function DiaryNote({ day, slug }: { day: string; slug: string }) {
  const [mood, setMood] = useState<Mood | null>(null);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const e = loadDiary()[day];
    if (e) {
      setMood(e.mood);
      setNote(e.note);
      setSaved(true);
    }
  }, [day]);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!mood) return;
    saveDiary(setEntry(loadDiary(), day, { mood, note, slug }));
    setSaved(true);
  }

  return (
    <form
      onSubmit={save}
      aria-labelledby="diary-title"
      className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="diary-title" className="font-bold">
          今日の恋日記
        </h2>
        <span className="text-xs text-muted">この端末だけに保存</span>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm text-muted">いまの気持ちは？</legend>
        <div className="grid grid-cols-3 gap-2">
          {MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mood === m.id}
              onClick={() => {
                setMood(m.id);
                setSaved(false);
              }}
              className={`tap flex flex-col items-center rounded-card-sm border py-2 text-sm font-bold transition-colors ${
                mood === m.id ? "border-primary bg-primary text-white" : "border-line bg-bg text-ink hover:bg-soft"
              }`}
            >
              <span aria-hidden="true" className="text-lg leading-none">
                {m.mark}
              </span>
              {m.label}
            </button>
          ))}
        </div>
      </fieldset>

      <label htmlFor="diary-note" className="text-sm text-muted">
        ひとことメモ（なくてもOK・{NOTE_MAX}文字まで）
      </label>
      <input
        id="diary-note"
        type="text"
        value={note}
        maxLength={NOTE_MAX}
        onChange={(e) => {
          setNote(e.target.value);
          setSaved(false);
        }}
        placeholder="例：自分からおはようを送れた"
        className="tap rounded-card-sm border border-field-line bg-bg px-3 py-2"
      />

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={!mood || saved}
          className="tap flex-1 rounded-full bg-primary px-4 py-3 font-bold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
        >
          {saved ? "保存しました" : "日記に残す"}
        </button>
        <Link href="/diary" prefetch={false} className="tap inline-flex items-center text-sm font-bold text-primary-text underline">
          恋日記を見る
        </Link>
      </div>
      <p role="status" className="sr-only">
        {saved ? "恋日記を保存しました" : ""}
      </p>
    </form>
  );
}
