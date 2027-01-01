import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import DrawStartLink from "@/components/DrawStartLink";
import NextDrawCountdown from "@/components/NextDrawCountdown";
import { OmikujiIcon } from "@/components/icons";
import { getStatusGroup, STATUS_GROUP_LABEL } from "@/lib/fortunes";
import { KIKKYO_LABEL } from "@/lib/kikkyo";
import { OG_DEFAULT, OG_IMAGES } from "@/lib/og-manifest";
import { DRAW_COOKIE, displayName, getDraw, isDrawOwner, statusLabel } from "@/lib/results";
import { SITE_NAME } from "@/lib/site";
import { SITE_URL } from "@/lib/site-url";
import { formatJaDate } from "@/lib/time";
import { getDb } from "@/lib/db";
import { getReactionCounts } from "@/lib/reactions";
import { getViewerKey } from "@/lib/viewer";
import DiaryNote from "./DiaryNote";
import DaikyoCare from "./DaikyoCare";
import KaisetsuBox from "./KaisetsuBox";
import LetterCard, { inkTiming } from "./LetterCard";
import LetterSkip from "./LetterSkip";
import PairLink from "./PairLink";
import ReactionButtons from "./ReactionButtons";
import ResultAnalytics from "./ResultAnalytics";
import SaveHistory from "./SaveHistory";
import ShareButtons from "./ShareButtons";
import ResultExtras from "@/components/ResultExtras";
import StampShare from "@/components/StampShare";

// Metadata and the page share one database read per request
const loadDraw = cache(getDraw);

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ letter?: string }> };

// Result pages are personal and thin: never indexed (PRD Section 17)
export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { slug } = await params;
  const draw = await loadDraw(slug);
  // Unknown result: same title as the 404 page (the page itself calls notFound())
  if (!draw) return { title: `ページが見つかりません｜${SITE_NAME}`, robots: { index: false, follow: false } };
  const title = draw ? `今日の恋みくじは「${KIKKYO_LABEL[draw.kikkyo]}」` : "恋みくじの結果";
  const description = draw ? draw.fortune.text.join(" ") : "恋ことみくじでひいた、今日の恋みくじの結果です。";
  // Pre-made image per fortune (scripts/gen-og.mjs), on SITE_URL like every
  // og:image. No nickname on it.
  const image = `${SITE_URL}${(draw && OG_IMAGES[draw.fortune.id]) || OG_DEFAULT}`;
  return {
    title: `${title}｜${SITE_NAME}`,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "ja_JP",
      url: `${SITE_URL}/result/${slug}`,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: `${title}｜${SITE_NAME}` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

// Blur mode: the real text is never sent; a blurred placeholder is shown instead
function Hidden({ label }: { label: string }) {
  return (
    <span className="inline-block select-none blur-[5px]" aria-label={label} role="img">
      ●●●●
    </span>
  );
}

export default async function ResultPage({ params, searchParams }: Props) {
  const { slug } = await params;
  // Right after the draw: the letter unfolds and is written in ink (DrawForm adds ?letter=1)
  const write = (await searchParams).letter === "1";
  const draw = await loadDraw(slug);
  if (!draw) notFound();

  // Owner = same signed draw cookie, or same user key (G1)
  const cookieStore = await cookies();
  const viewerKey = await getViewerKey((await headers()).get("cookie"));
  const mine = await isDrawOwner(draw, cookieStore.get(DRAW_COOKIE)?.value, viewerKey);

  const { fortune } = draw;
  const status = statusLabel(draw.status);
  // In blur mode, never expose status-specific kaisetsu hints on screen
  const statusGroup = draw.blur ? null : getStatusGroup(draw.status);
  const statusLine = statusGroup ? fortune.kaisetsu_by_status?.[statusGroup] ?? null : null;
  const statusGroupLabel = statusGroup ? STATUS_GROUP_LABEL[statusGroup] : null;

  const inkEnd = inkTiming(fortune.text).end;
  // Anonymous totals for this message (0 until someone really presses)
  const reactionCounts = await getReactionCounts(await getDb(), fortune.id).catch(() => ({ hit: 0, miss: 0 }));

  return (
    <div
      id="letter-flow"
      className="mx-auto flex max-w-[560px] flex-col gap-6 px-4 py-6"
      style={{ "--ink-end": `${inkEnd}ms` } as React.CSSProperties}
    >
      <LetterCard
        kikkyo={draw.kikkyo}
        lines={fortune.text}
        to={draw.blur ? <Hidden label="ひみつ" /> : displayName(draw.nickname, draw.honorific)}
        date={<><time dateTime={draw.day}>{formatJaDate(draw.day)}</time>の恋文</>}
        taian={draw.isTaian}
        status={status ? (draw.blur ? <Hidden label="ひみつ" /> : status) : null}
        write={write}
        skip={write ? <LetterSkip targetId="letter-flow" doneAt={inkEnd + 600} /> : null}
      />

      <div className={`flex flex-col gap-6 ${write ? "ink-later" : ""}`}>
      {(draw.kikkyo === "daikyo" || draw.kikkyo === "suekichi") && <DaikyoCare slug={slug} kikkyo={draw.kikkyo} />}

      {fortune.kaisetsu && fortune.kaisetsu.length > 0 && (
        <KaisetsuBox
          fortuneId={fortune.id}
          lines={fortune.kaisetsu}
          statusGroupLabel={statusGroupLabel}
          statusLine={statusLine}
        />
      )}

      <section aria-labelledby="next-step" className="flex flex-col gap-1 rounded-card bg-soft p-5">
        <h2 id="next-step" className="text-sm font-bold text-primary-text">
          次の一歩
        </h2>
        <p className="font-medium">{fortune.next_step}</p>
      </section>

      {/* Lucky items */}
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

      <ResultExtras fortuneId={fortune.id} date={draw.day} />
      {fortune.id.startsWith("u") && (
        <p className="text-center text-xs font-bold text-primary-text">みんなの恋ことばから採用された言葉です</p>
      )}

      {mine ? (
        <>
          <ResultAnalytics slug={slug} kikkyo={draw.kikkyo} isTaian={draw.isTaian} fortuneId={fortune.id} />
          <SaveHistory
            entry={{ slug, day: draw.day, kikkyo: draw.kikkyo, lines: fortune.text, taian: draw.isTaian, fid: fortune.id }}
          />
          <ReactionButtons slug={slug} fortuneId={fortune.id} initial={draw.reaction} initialCounts={reactionCounts} />
          <DiaryNote day={draw.day} slug={slug} />
          <ShareButtons
            slug={slug}
            image={{
              kikkyo: draw.kikkyo,
              lines: fortune.text,
              dateLabel: formatJaDate(draw.day),
              name: draw.blur ? null : displayName(draw.nickname, draw.honorific),
              actionTip: fortune.action_tip,
              luckyColor: fortune.lucky_color,
              luckyTime: fortune.lucky_time,
            }}
          />
          <StampShare kikkyo={draw.kikkyo} dateLabel={formatJaDate(draw.day)} />
          <PairLink slug={slug} />
          <NextDrawCountdown withLinks />
        </>
      ) : (
        <>
        {reactionCounts.hit > 0 && (
          <p className="text-center text-sm text-muted">この言葉に「刺さった」は{reactionCounts.hit}人</p>
        )}
        <DrawStartLink
          href="/"
          prefetch={false}
          source="result"
          className="tap flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark"
        >
          <OmikujiIcon className="h-6 w-6" />
          自分もひいてみる
        </DrawStartLink>
        </>
      )}

      <p className="rounded-card-sm bg-soft/60 px-4 py-3 text-center text-xs text-muted">
        恋みくじは楽しむためのものです。結果は未来を約束するものではありません。
      </p>
      </div>
    </div>
  );
}
