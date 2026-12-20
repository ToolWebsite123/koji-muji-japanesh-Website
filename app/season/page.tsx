import type { Metadata } from "next";
import Link from "next/link";
import SeasonContent from "@/components/SeasonContent";
import data from "@/data/season-fortunes.json";
import { currentSeason, nextSeason, seasonDateLabel, SEASONS, type SeasonId, type SeasonMessage } from "@/lib/season";
import { withSeo } from "@/lib/seo";
import SeasonApp, { SeasonOrnament } from "./SeasonApp";

const MESSAGES = data as SeasonMessage[];

// Meta + body from the SEO process doc (2026-12-20), sections 6-9.
// The old meta mentioned only Christmas and Valentine; the new one covers
// all five seasons (valentine/sakura/tanabata/halloween/christmas).
export async function generateMetadata(): Promise<Metadata> {
  return withSeo("/season", {
    title: "クリスマス占い｜バレンタイン・七夕も引ける季節の恋みくじ｜恋ことみくじ",
    description:
      "クリスマス占いは、12月20日〜25日だけ引ける無料のクリスマス恋みくじです。バレンタイン・さくら・七夕・ハロウィンも期間限定で引けます。登録不要で、結果はこの端末だけに保存されます。",
  });
}

export default function SeasonPage() {
  const season = currentSeason();
  const next = nextSeason();
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">クリスマス占い</span>
          季節の恋みくじは5つの期間だけ引けます
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          クリスマス占いは、12月20日から25日まで引ける無料のクリスマス恋みくじです。名前も生年月日も聞かず、ボタンを押すだけで引けます。
        </p>
        <p className="text-sm text-muted">
          このページでは、バレンタイン・さくら・七夕・ハロウィン・クリスマスの5つの季節恋みくじを、決まった期間だけ引けます。先に
          <a href="#kikan" className="font-bold text-primary-text underline underline-offset-4">
            5つの季節と引ける期間
          </a>
          を見てから引くこともできます。
        </p>
      </header>
      <div className="mx-auto w-full max-w-[640px]">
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
      </div>
      <SeasonContent />
    </div>
  );
}
