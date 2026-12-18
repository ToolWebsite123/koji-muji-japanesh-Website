import type { Metadata } from "next";
import Link from "next/link";
import data from "@/data/season-fortunes.json";
import { currentSeason, nextSeason, seasonDateLabel, SEASONS, type SeasonId, type SeasonMessage } from "@/lib/season";
import { withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import SeasonApp, { SeasonOrnament } from "./SeasonApp";

const MESSAGES = data as SeasonMessage[];

export async function generateMetadata(): Promise<Metadata> {
  return withSeo("/season", {
    title: `季節の恋みくじ｜クリスマス・バレンタイン限定｜${SITE_NAME}`,
    description: "クリスマス（12月20日〜25日）とバレンタイン（2月1日〜14日）だけ引ける、特別なデザインの恋みくじ。無料・登録なし。",
  });
}

export default function SeasonPage() {
  const season = currentSeason();
  const next = nextSeason();
  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">季節の恋みくじ</h1>
        <p className="text-sm text-muted">さくら・七夕・ハロウィン・クリスマス・バレンタインの期間だけ引ける、特別な恋みくじです。</p>
      </header>

      {season ? (
        <SeasonApp season={season} messages={MESSAGES.filter((m) => m.season === season)} />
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
      <p className="text-center text-xs text-muted">恋みくじはエンターテインメントです。結果は未来を約束するものではありません。</p>
    </div>
  );
}
