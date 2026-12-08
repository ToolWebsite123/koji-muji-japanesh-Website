"use client";

import { useEffect } from "react";
import { TRACKED_DRAW_KEY, trackEvent } from "@/lib/analytics";
import type { Kikkyo } from "@/lib/kikkyo";

type Props = {
  slug: string;
  kikkyo: Kikkyo;
  isTaian: boolean;
  fortuneId: string;
};

// Fires GA4 draw_complete once per result slug for its owner (PRD Section 16)
export default function ResultAnalytics({ slug, kikkyo, isTaian, fortuneId }: Props) {
  useEffect(() => {
    try {
      if (localStorage.getItem(TRACKED_DRAW_KEY) === slug) return;
      localStorage.setItem(TRACKED_DRAW_KEY, slug);
    } catch {
      // ignore storage errors
    }
    trackEvent("draw_complete", { kikkyo, is_taian: isTaian, fortune_id: fortuneId });
  }, [slug, kikkyo, isTaian, fortuneId]);

  return null;
}

