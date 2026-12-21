"use client";

// Which season is open depends on today's date, so it cannot be baked into
// the prerendered /season HTML (a build-day snapshot would go stale in the
// edge cache). The static HTML shows a neutral loading note; on mount the
// real current/next season takes over.

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  currentSeason,
  nextSeason,
  seasonDateLabel,
  SEASONS,
  type SeasonId,
  type SeasonMessage,
} from "@/lib/season";
import SeasonApp, { SeasonOrnament } from "./SeasonApp";

type Next = { id: SeasonId; daysLeft: number };

export default function SeasonGate({ messages }: { messages: SeasonMessage[] }) {
  const [season, setSeason] = useState<SeasonId | null>(null);
  const [next, setNext] = useState<Next | null>(null);

  useEffect(() => {
    setSeason(currentSeason());
    const n = nextSeason();
    setNext({ id: n.id, daysLeft: n.daysLeft });
  }, []);

  if (!next) {
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <p className="rounded-card-lg border border-line bg-surface p-6 text-center text-sm text-muted" aria-live="polite">
          季節の恋みくじを読みこんでいます…
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[640px]">
    {season ? (
      <SeasonApp season={season} messages={messages.filter((m) => m.season === season)} />
    ) : (
      <section aria-labelledby="coming-soon" className="flex flex-col gap-4">
        <div className="rounded-card-lg border border-line bg-surface p-6 text-center">
          <h2 id="coming-soon" className="text-lg font-extrabold">
            ただいま準備中です
          </h2>
          <p className="mt-2 text-sm">
            次は<strong className="text-primary-text">{SEASONS[next.id].name}</strong>。
            <br />
            {seasonDateLabel(next.id)}に引けます（あと{next.daysLeft}日）。
          </p>
          <Link href="/draw" className="tap mt-4 inline-flex items-center rounded-full bg-primary px-6 text-sm font-bold text-white hover:bg-primary-dark">
            今日の恋みくじをひく
          </Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(SEASONS) as SeasonId[]).map((id) => (
            <li key={id} className={`season-card season-${id} relative flex flex-col items-center gap-2 overflow-hidden rounded-card-lg px-5 py-6 text-center`}>
              <SeasonOrnament season={id} />
              <p className="font-display text-lg font-extrabold">{SEASONS[id].name}</p>
              <p className="text-sm">{seasonDateLabel(id)}</p>
              <p className="rounded-full border border-[#f3d58e]/60 px-3 py-0.5 text-xs">近日公開</p>
            </li>
          ))}
        </ul>
      </section>
    )}
    </div>
  );
}
