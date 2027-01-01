"use client";

import { useEffect, useState } from "react";
import KikkyoIcon from "@/components/KikkyoIcon";
import Kotori from "@/components/Kotori";
import { KIKKYO_LABEL } from "@/lib/kikkyo";
import { pickSeasonMessage, SEASON_STORE, SEASONS, type SeasonId, type SeasonMessage } from "@/lib/season";
import { fortuneDay } from "@/lib/time";
import { loadProgress, recordCollected, saveProgress } from "@/lib/progress";

type Saved = { seed: number; drawn: Partial<Record<SeasonId, string>> };

function readSaved(): Saved | null {
  try {
    const v = JSON.parse(localStorage.getItem(SEASON_STORE) ?? "null") as Saved | null;
    return v && Number.isInteger(v.seed) ? { seed: v.seed, drawn: v.drawn ?? {} } : null;
  } catch {
    return null;
  }
}

export function SeasonOrnament({ season }: { season: SeasonId }) {
  if (season === "christmas" || season === "tanabata") {
    return (
      <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true">
        <path d="M20 3 L24.5 15 L37 15.5 L27 23 L30.5 35.5 L20 28.5 L9.5 35.5 L13 23 L3 15.5 L15.5 15 Z" fill="#F3D58E" />
        {season === "tanabata" && <path d="M8 34 C14 30 26 30 32 34" stroke="#F3D58E" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.8" />}
      </svg>
    );
  }
  if (season === "sakura") {
    // Five soft petals around a gold center (original drawing)
    return (
      <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M20 20 C16 14 16 7 20 3 C24 7 24 14 20 20 Z"
            fill="#F2B8C6"
            transform={`rotate(${deg} 20 20)`}
          />
        ))}
        <circle cx="20" cy="20" r="3" fill="#F3D58E" />
      </svg>
    );
  }
  if (season === "halloween") {
    // A round pumpkin with a kind face (original drawing)
    return (
      <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true">
        <path d="M20 8 C19 5 20 3 23 2 C22 5 22 7 23 9 Z" fill="#7A8B4F" />
        <ellipse cx="20" cy="23" rx="15" ry="12" fill="#D97B36" />
        <path d="M20 11 C16 16 16 30 20 35 M20 11 C24 16 24 30 20 35" stroke="#B55E24" strokeWidth="1.4" fill="none" opacity="0.7" />
        <circle cx="14.5" cy="21" r="1.8" fill="#2A0710" />
        <circle cx="25.5" cy="21" r="1.8" fill="#2A0710" />
        <path d="M14 27 C17 30 23 30 26 27" stroke="#2A0710" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true">
      <path d="M20 35 C8 27 3 20 3 13 C3 7.5 7.5 4 12 4 C15.5 4 18.5 6 20 9 C21.5 6 24.5 4 28 4 C32.5 4 37 7.5 37 13 C37 20 32 27 20 35 Z" fill="#6B3A2A" />
      <path d="M11 13 C12.5 10.5 15 10 16.5 11.5" stroke="#F3D58E" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}

// One seasonal message per day per device (kept in localStorage; nothing is sent)
export default function SeasonApp({ season, messages }: { season: SeasonId; messages: SeasonMessage[] }) {
  const [msg, setMsg] = useState<SeasonMessage | null>(null);
  const s = SEASONS[season];

  useEffect(() => {
    const saved = readSaved();
    if (!saved?.drawn[season]) return;
    // Backfill the 図鑑 with the last seasonal message this device drew
    // (Hook B): the stored seed + day rebuild the exact same message.
    const lastDay = saved.drawn[season] as string;
    const last = pickSeasonMessage(messages, saved.seed, lastDay);
    saveProgress(
      recordCollected(loadProgress(), { fid: last.id, kikkyo: last.kikkyo, lines: last.text, day: lastDay, slug: "" }),
    );
    if (lastDay === fortuneDay()) setMsg(last);
  }, [season, messages]);

  function draw() {
    const saved = readSaved() ?? { seed: (crypto.getRandomValues(new Uint32Array(1))[0] & 0x7ffffffe) + 1, drawn: {} };
    const day = fortuneDay();
    saved.drawn[season] = day;
    try {
      localStorage.setItem(SEASON_STORE, JSON.stringify(saved));
    } catch {
      // not saved
    }
    const picked = pickSeasonMessage(messages, saved.seed, day);
    // Hook B: seasonal messages are collected in the 図鑑 (device only,
    // streak untouched — that is for the daily 恋みくじ).
    saveProgress(
      recordCollected(loadProgress(), { fid: picked.id, kikkyo: picked.kikkyo, lines: picked.text, day, slug: "" }),
    );
    setMsg(picked);
  }

  return (
    <div className={`season-card season-${season} relative flex flex-col items-center gap-5 overflow-hidden rounded-card-lg px-6 py-10 text-center`}>
      <SeasonOrnament season={season} />
      <p className="font-display text-sm tracking-[0.3em] text-[#f3d58e]">{s.eyebrow}</p>
      <h2 id="current-season" className="font-display text-2xl font-extrabold">{s.name}</h2>
      {!msg ? (
        <>
          <Kotori mood="happy" carry={season === "christmas" ? "gold-letter" : "letter"} className="kotori-bob h-24 w-28" />
          <p className="text-sm">{s.lead}</p>
          <button
            type="button"
            onClick={draw}
            className="tap rounded-full bg-[#e2b86b] px-10 py-3 font-display text-lg font-extrabold text-[#2a0710] hover:bg-[#f3d58e]"
          >
            {s.name}をひく
          </button>
          <p className="text-xs opacity-90">一日にひとつ。この期間だけの特別な言葉です。</p>
        </>
      ) : (
        <div className="letter-unfold flex w-full flex-col items-center gap-4">
          <p id="season-level" className="inline-flex items-center gap-2 rounded-full bg-[#e2b86b] px-5 py-1.5 text-xl font-extrabold text-[#2a0710]">
            <span className="rounded-full bg-white/85 p-1">
              <KikkyoIcon kikkyo={msg.kikkyo} className="h-4 w-4" />
            </span>
            {KIKKYO_LABEL[msg.kikkyo]}
          </p>
          <div className="letter-paper w-full rounded-card border border-line px-5 py-6">
            <p className="flex flex-col gap-1 text-xl font-extrabold leading-relaxed">
              {msg.text.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </p>
            <p className="mt-4 text-sm">
              <span className="font-bold text-primary-text">次の一歩：</span>
              {msg.next}
            </p>
          </div>
          <p className="text-xs opacity-90">この言葉は恋みくじ図鑑にしまわれました。また明日、ちがう言葉が届きます。</p>
        </div>
      )}
    </div>
  );
}
