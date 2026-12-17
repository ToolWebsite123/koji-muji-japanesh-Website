import type { Metadata } from "next";
import Link from "next/link";
import Kotori from "@/components/Kotori";
import { getDb } from "@/lib/db";
import { resolvePairLink } from "@/lib/pair";
import { getDraw } from "@/lib/results";
import { SITE_NAME } from "@/lib/site";
import { formatJaDate } from "@/lib/time";
import KaisetsuBox from "@/app/result/[slug]/KaisetsuBox";
import LetterCard from "@/app/result/[slug]/LetterCard";

// ふたりみくじ: the same result, shared through a 24-hour link.
// Personal and short-lived: never indexed. The nickname and love status are
// always hidden here, whoever opens the link.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `ふたりみくじ｜${SITE_NAME}`,
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ token: string }> };

function Expired() {
  return (
    <div className="mx-auto flex max-w-[560px] flex-col items-center gap-5 px-4 py-10 text-center">
      <Kotori mood="worried" carry="letter" className="h-auto w-28" />
      <h1 className="text-2xl font-extrabold">このリンクは開けなくなりました</h1>
      <p className="text-sm text-muted">
        ふたりみくじのリンクは24時間で期限が切れます。送ってくれた人に、新しいリンクを作ってもらってね。
      </p>
      <Link
        href="/draw"
        prefetch={false}
        className="tap inline-flex items-center rounded-full bg-primary px-8 py-3 font-bold text-white hover:bg-primary-dark"
      >
        自分の恋みくじをひく
      </Link>
    </div>
  );
}

export default async function PairPage({ params }: Props) {
  const { token } = await params;
  const link = await resolvePairLink(await getDb(), token).catch(() => null);
  const draw = link ? await getDraw(link.slug) : null;
  if (!link || !draw) return <Expired />;

  const { fortune } = draw;
  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <p className="font-display text-sm tracking-[0.3em] text-primary-text">ふたりみくじ</p>
        <p className="text-sm text-muted">
          大切な人が送ってくれた恋文です。ふたりで同じ結果を見ています。
          <br />
          このページは24時間で開けなくなります。
        </p>
      </header>

      <LetterCard
        kikkyo={draw.kikkyo}
        lines={fortune.text}
        to="あなた"
        date={
          <>
            <time dateTime={draw.day}>{formatJaDate(draw.day)}</time>の恋文
          </>
        }
        taian={draw.isTaian}
        status={null}
        write={false}
      />

      {fortune.kaisetsu && fortune.kaisetsu.length > 0 && (
        <KaisetsuBox fortuneId={fortune.id} lines={fortune.kaisetsu} statusGroupLabel={null} statusLine={null} />
      )}

      <section aria-labelledby="pair-next-step" className="flex flex-col gap-1 rounded-card bg-soft p-5">
        <h2 id="pair-next-step" className="text-sm font-bold text-primary-text">
          次の一歩
        </h2>
        <p className="font-medium">{fortune.next_step}</p>
      </section>

      <dl className="grid grid-cols-2 gap-3">
        <div className="col-span-2 rounded-card border border-line bg-surface p-4">
          <dt className="text-xs font-bold text-primary-text">今日のラッキーアクション</dt>
          <dd className="mt-1 font-medium">{fortune.action_tip}</dd>
        </div>
        <div className="rounded-card border border-line bg-surface p-4">
          <dt className="text-xs font-bold text-primary-text">ラッキーカラー</dt>
          <dd className="mt-1 font-medium">{fortune.lucky_color}</dd>
        </div>
        <div className="rounded-card border border-line bg-surface p-4">
          <dt className="text-xs font-bold text-primary-text">ラッキータイム</dt>
          <dd className="mt-1 font-medium">{fortune.lucky_time}</dd>
        </div>
      </dl>

      <Link
        href="/draw"
        prefetch={false}
        className="tap flex w-full items-center justify-center rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm hover:bg-primary-dark"
      >
        自分もひいてみる
      </Link>
      <p className="rounded-card-sm bg-soft/60 px-4 py-3 text-center text-xs text-muted">
        恋みくじは楽しむためのものです。結果は未来を約束するものではありません。
      </p>
    </div>
  );
}
