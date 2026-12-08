"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { addToHistory, type HistoryEntry } from "@/lib/history";
import { loadProgress, recordDraw, saveProgress } from "@/lib/progress";
import { BADGES, type Badge, earnedBadges, applyFreeze, streakInfo } from "@/lib/streak";
import { fortuneDay } from "@/lib/time";

type Note = { streak: number; freezeUsed: boolean; newBadges: Badge[] };

// Adds the owner's result to this device's history (PRD F7), the collection (G4)
// and the draw days (G5), then shows the streak and any new badge.
export default function SaveHistory({ entry }: { entry: HistoryEntry & { fid: string } }) {
  const [note, setNote] = useState<Note | null>(null);

  useEffect(() => {
    addToHistory(entry);
    const today = fortuneDay();
    const before = loadProgress();
    const after = applyFreeze(
      recordDraw(before, { fid: entry.fid, kikkyo: entry.kikkyo, lines: entry.lines, day: entry.day, slug: entry.slug }),
      entry.day,
    );
    saveProgress(after);

    const had = earnedBadges(before, today);
    const has = earnedBadges(after, today);
    setNote({
      // Only show the streak on today's result, not when re-opening an old one
      streak: entry.day === today ? streakInfo(after, today).current : 0,
      freezeUsed: after.freezes.length > before.freezes.length,
      newBadges: BADGES.filter((b) => has.has(b.id) && !had.has(b.id)),
    });
  }, [entry]);

  if (!note || (note.streak < 2 && note.newBadges.length === 0)) return null;

  return (
    <section aria-label="記録" className="flex flex-col gap-2 rounded-card border border-line bg-surface p-4 text-center">
      {note.streak >= 2 && (
        <p className="font-bold">
          <span className="font-display text-2xl text-primary-text">{note.streak}</span>日つづけてひいています
        </p>
      )}
      {note.freezeUsed && (
        <p className="text-sm text-muted">昨日の分は、今月のお休みチケットでつながりました。</p>
      )}
      {note.newBadges.map((b) => (
        <p key={b.id} className="text-sm">
          新しいバッジ
          <span className="mx-1 inline-block rounded-full bg-gold px-2.5 font-bold text-on-gold">{b.name}</span>
          を手に入れました
        </p>
      ))}
      <Link href="/collection#badges" prefetch={false} className="text-sm font-bold text-primary-text underline">
        図鑑とバッジを見る
      </Link>
    </section>
  );
}
