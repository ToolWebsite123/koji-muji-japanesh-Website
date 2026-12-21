"use client";

// /season header (Group C item 20): the prerendered HTML shows the neutral
// 季節の恋みくじ wording (lib/season.ts SEASON_NEUTRAL_*), which is never
// stale in the edge cache. After mount this swaps the H1 eyebrow, intro,
// document.title and meta description to the active season (or the next
// one out of season), and restores the neutral values on unmount so a
// client-side navigation never inherits a season title.

import { useEffect, useState } from "react";
import {
  seasonDateLabel,
  seasonDescription,
  seasonHeadline,
  seasonTitle,
  SEASON_LABEL,
  SEASONS,
  type SeasonId,
} from "@/lib/season";

type Headline = { id: SeasonId; active: boolean };

const META_SELECTORS = [
  'meta[name="description"]',
  'meta[property="og:title"]',
  'meta[property="og:description"]',
  'meta[name="twitter:title"]',
  'meta[name="twitter:description"]',
] as const;

export default function SeasonHeader() {
  const [headline, setHeadline] = useState<Headline | null>(null);

  useEffect(() => {
    const h = seasonHeadline();
    setHeadline(h);
    const title = seasonTitle(h.id);
    const description = seasonDescription(h.id, h.active);
    const originalTitle = document.title;
    const metas = META_SELECTORS.map((selector) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      return { el, content: el?.getAttribute("content") ?? null };
    });
    document.title = title;
    for (const { el } of metas) {
      if (!el) continue;
      el.setAttribute("content", el.getAttribute("property")?.endsWith("title") || el.name === "twitter:title" ? title : description);
    }
    return () => {
      document.title = originalTitle;
      for (const { el, content } of metas) {
        if (el && content !== null) el.setAttribute("content", content);
      }
    };
  }, []);

  const eyebrow = headline ? SEASON_LABEL[headline.id] : "季節の恋みくじ";
  const intro = !headline
    ? "季節の恋みくじは、5つの期間だけ引ける無料の恋みくじです。名前も生年月日も聞かず、ボタンを押すだけで引けます。"
    : headline.active
      ? `${SEASON_LABEL[headline.id]}は、${seasonDateLabel(headline.id)}に引ける無料の${SEASONS[headline.id].name}です。名前も生年月日も聞かず、ボタンを押すだけで引けます。`
      : `次は${SEASONS[headline.id].name}。${seasonDateLabel(headline.id)}に引けます。名前も生年月日も聞かず、期間中はボタンを押すだけで引けます。`;

  return (
    <header className="flex flex-col items-center gap-3 text-center">
      <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
        <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">{eyebrow}</span>
        季節の恋みくじは5つの期間だけ引けます
      </h1>
      <p className="max-w-[960px] leading-8 text-ink/90">{intro}</p>
      <p className="text-sm text-muted">
        このページでは、バレンタイン・さくら・七夕・ハロウィン・クリスマスの5つの季節恋みくじを、決まった期間だけ引けます。先に
        <a href="#kikan" className="font-bold text-primary-text underline underline-offset-4">
          5つの季節と引ける期間
        </a>
        を見てから引くこともできます。
      </p>
    </header>
  );
}
