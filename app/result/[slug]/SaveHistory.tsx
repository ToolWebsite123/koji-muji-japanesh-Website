"use client";

import { useEffect } from "react";
import { addToHistory, type HistoryEntry } from "@/lib/history";

// Adds the owner's result to this device's history (PRD F7). Renders nothing.
export default function SaveHistory({ entry }: { entry: HistoryEntry }) {
  useEffect(() => {
    addToHistory(entry);
  }, [entry]);
  return null;
}
