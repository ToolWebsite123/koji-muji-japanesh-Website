import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import DrawStartLink from "@/components/DrawStartLink";
import { OmikujiIcon } from "@/components/icons";
import { getStatusGroup, STATUS_GROUP_LABEL } from "@/lib/fortunes";
import { KIKKYO_LABEL, type Kikkyo } from "@/lib/kikkyo";
import { OG_DEFAULT, OG_IMAGES } from "@/lib/og-manifest";
import { DRAW_COOKIE, displayName, getDraw, isDrawOwner, statusLabel } from "@/lib/results";
import { SITE_NAME, siteOrigin } from "@/lib/site";
import { formatJaDate } from "@/lib/time";
import { getViewerKey } from "@/lib/viewer";
import DiaryNote from "./DiaryNote";
import DaikyoCare from "./DaikyoCare";
import KaisetsuBox from "./KaisetsuBox";
import ReactionButtons from "./ReactionButtons";
import ResultAnalytics from "./ResultAnalytics";
import SaveHistory from "./SaveHistory";
import ShareButtons from "./ShareButtons";

// Metadata and the page share one database read per request
const loadDraw = cache(getDraw);

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

// Result pages are personal and thin: never indexed (PRD Section 17)
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const draw = await loadDraw(slug);
  // Unknown result: same title as the 404 page (the page itself calls notFound())
  if (!draw) return { title: `ページが見つかりません｜${SITE_NAME}`, robots: { index: false, follow: false } };
  const origin = await siteOrigin();
  const title = draw ? `今日の恋みくじは「${KIKKYO_LABEL[draw.kikkyo]}」` : "恋みくじの結果";
  const description = draw ? draw.fortune.text.join(" ") : "恋ことみくじでひいた、今日の恋みくじの結果です。";
  // Pre-made image per fortune (scripts/gen-og.mjs). No nickname on it.
  const image = `${origin}${(draw && OG_IMAGES[draw.fortune.id]) || OG_DEFAULT}`;
  return {
    title: `${title}｜${SITE_NAME}`,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "ja_JP",
      url: `${origin}/result/${slug}`,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: `${title}｜${SITE_NAME}` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

const BADGE: Record<Kikkyo, string> = {
  daidaikichi: "bg-gold text-on-gold",
  daikichi: "bg-primary text-white",
  daikyo: "bg-dark-card text-white",
};

// Blur mode: the real text is never sent; a blurred placeholder is shown instead
function Hidden({ label }: { label: string }) {
  return (
    <span className="inline-block select-none blur-[5px]" aria-label={label} role="img">
      ●●●●
    </span>
  );
}

export default async function ResultPage({ params }: Props) {
  const { slug } = await params;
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

  return (
    <div className="mx-auto flex max-w-[480px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <p className="flex items-center gap-2 text-sm text-muted-2">
          <span>
            <time dateTime={draw.day}>{formatJaDate(draw.day)}</time>の恋みくじ
          </span>
          {draw.isTaian && (
            <span className="rounded-full bg-soft px-2 text-xs font-bold text-primary-text">大安</span>
          )}
        </p>
        <h1 className="text-xl font-bold">
          {draw.blur ? <Hidden label="ひみつ" /> : displayName(draw.nickname, draw.honorific)}
          へのメッセージ
        </h1>
        {status && (
          <p className="rounded-full border border-line bg-surface px-3 py-0.5 text-sm text-muted-2">
            {draw.blur ? <Hidden label="ひみつ" /> : status}
          </p>
        )}
      </header>

      {/* The fortune slip */}
      <article
        aria-labelledby="kikkyo"
        className="flex flex-col items-center gap-6 rounded-card-lg border border-line bg-surface px-6 py-8 shadow-sm"
      >
        <p
          id="kikkyo"
          className={`rounded-full px-8 py-2 font-display text-3xl font-extrabold tracking-widest ${BADGE[draw.kikkyo]}`}
        >
          {KIKKYO_LABEL[draw.kikkyo]}
        </p>
        <p className="text-center font-display text-2xl font-semibold leading-loose">
          {fortune.text.map((line, i) => (
            <span key={i} className="block">
              {line}
            </span>
          ))}
        </p>
      </article>

      {draw.kikkyo === "daikyo" && <DaikyoCare slug={slug} />}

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

      {mine ? (
        <>
          <ResultAnalytics slug={slug} kikkyo={draw.kikkyo} isTaian={draw.isTaian} fortuneId={fortune.id} />
          <SaveHistory
            entry={{ slug, day: draw.day, kikkyo: draw.kikkyo, lines: fortune.text, taian: draw.isTaian, fid: fortune.id }}
          />
          <ReactionButtons slug={slug} fortuneId={fortune.id} initial={draw.reaction} />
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
          <p className="text-center text-sm text-muted">次の恋みくじは、明日の朝4時からひけます。</p>
        </>
      ) : (
        <DrawStartLink
          href="/"
          prefetch={false}
          source="result"
          className="tap flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark"
        >
          <OmikujiIcon className="h-6 w-6" />
          自分もひいてみる
        </DrawStartLink>
      )}

      <p className="rounded-card-sm bg-soft/60 px-4 py-3 text-center text-xs text-muted">
        恋みくじは楽しむためのものです。結果は未来を約束するものではありません。
      </p>
    </div>
  );
}
