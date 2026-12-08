"use client";

import { useEffect } from "react";
import { addToHistory, type HistoryEntry } from "@/lib/history";
import { loadProgress, recordDraw, saveProgress } from "@/lib/progress";

// Adds the owner's result to this device's history (PRD F7)
// and to the collection / draw days (G4, G5). Renders nothing.
export default function SaveHistory({ entry }: { entry: HistoryEntry & { fid: string } }) {
  useEffect(() => {
    addToHistory(entry);
    saveProgress(
      recordDraw(loadProgress(), {
        fid: entry.fid,
        kikkyo: entry.kikkyo,
        lines: entry.lines,
        day: entry.day,
        slug: entry.slug,
      }),
    );
  }, [entry]);
  return null;
}
