import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DrawStartLink from "@/components/DrawStartLink";
import KikkyoIcon from "@/components/KikkyoIcon";
import KotobaShareButton from "@/components/KotobaShareButton";
import UpdatedDate from "@/components/UpdatedDate";
import Kotori from "@/components/Kotori";
import WaxSeal from "@/components/WaxSeal";
import { KIKKYO_ACCENT, KIKKYO_BADGE, KIKKYO_LABEL } from "@/lib/kikkyo";
import { FORTUNES } from "@/lib/fortunes";
import { getKotoba, kotobaDescription, kotobaHref, kotobaJsonLd, kotobaLine, kotobaStatuses, kotobaTitle, similarKotoba } from "@/lib/kotoba";
import { kotobaAbout } from "@/lib/kotoba-about";
import { OG_DEFAULT, OG_IMAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import { KOTOBA_INDEXABLE } from "@/lib/seo-pages";
import { SITE_NAME } from "@/lib/site";
import { parseUserFortuneId, userFortuneHref } from "@/lib/user-fortune";
import { getApprovedUserFortune } from "@/lib/user-fortune-list";
import UserKotobaPage, { userKotobaDescription, userKotobaTitle } from "../UserKotobaPage";

type Props = { params: Promise<{ id: string }> };

// The 427 bundled message pages are prerendered at build time and
// edge-cached. Approved user messages (/kotoba/u<id>, Group D item 4)
// arrive without a redeploy, so those ids render on demand from the
// 60 s cached D1 lookup (lib/user-fortune-list.ts) and are excluded
// from the public edge-cache headers (lib/cache-headers.ts). Any other
// id is a plain 404 without touching D1.
export const dynamicParams = true;

export function generateStaticParams() {
  return FORTUNES.map((f) => ({ id: f.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const segment = (await params).id;
  const userId = parseUserFortuneId(segment);
  if (userId !== null) {
    const uf = await getApprovedUserFortune(userId).catch(() => null);
    if (!uf) return { title: `ページが見つかりません｜${SITE_NAME}`, robots: { index: false, follow: false } };
    return withSeo(userFortuneHref(uf.id), {
      title: `${userKotobaTitle(uf)}｜${SITE_NAME}`,
      description: userKotobaDescription(uf),
    });
  }
  const f = getKotoba(segment);
  if (!f) return { title: `ページが見つかりません｜${SITE_NAME}`, robots: { index: false, follow: false } };
  // Same pre-made share image as the result page for this fortune, on SITE_URL
  return withSeo(
    `/kotoba/${f.id}`,
    {
      title: `${kotobaTitle(f)}｜${SITE_NAME}`,
      description: kotobaDescription(f),
      ...(KOTOBA_INDEXABLE ? {} : { robots: { index: false, follow: true } }),
    },
    OG_IMAGES[f.id] ?? OG_DEFAULT,
  );
}

// One public page per fortune message (the same words anyone can draw). Personal results stay noindex.
export default async function KotobaPage({ params }: Props) {
  const segment = (await params).id;
  const userId = parseUserFortuneId(segment);
  if (userId !== null) {
    const uf = await getApprovedUserFortune(userId).catch(() => null);
    if (!uf) notFound();
    return <UserKotobaPage fortune={uf} />;
  }
  const f = getKotoba(segment);
  if (!f) notFound();
  const statuses = kotobaStatuses(f);
  const similar = similarKotoba(f, 5);
  const cardImage = OG_IMAGES[f.id] ?? OG_DEFAULT;
  const level = KIKKYO_LABEL[f.kikkyo];
  const about = kotobaAbout(f);

  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-6 px-4 py-6">
      <script
        type="application/ld+json"
        // Static content from data/fortunes.json only (no user input)
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(kotobaJsonLd(f, OG_IMAGES[f.id] ?? OG_DEFAULT)).replace(/</g, "\\u003c"),
        }}
      />
      <nav aria-label="パンくずリスト" className="text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="tap inline-flex items-center underline-offset-4 hover:underline">ホーム</Link>
          </li>
          <li aria-hidden="true">›</li>
          <li>
            <Link href="/kotoba" className="tap inline-flex items-center underline-offset-4 hover:underline">恋みくじの言葉</Link>
          </li>
          <li aria-hidden="true">›</li>
          <li>
            <Link href={kotobaHref({ kikkyo: f.kikkyo })} className="tap inline-flex items-center underline-offset-4 hover:underline">{level}</Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page" className="tap inline-flex items-center font-bold text-ink/80">
            {kotobaLine(f)}
          </li>
        </ol>
      </nav>

      {/* Large card image: the same pre-made OG image (result level +
          message) used for sharing, shown at the top of the page. */}
      <figure className="overflow-hidden rounded-card-lg border border-line shadow-md">
        {/* eslint-disable-next-line @next/next/no-img-element -- static OG PNG, no image optimizer on Workers */}
        <img
          src={cardImage}
          width={1200}
          height={630}
          alt={`${level}の恋みくじの言葉「${kotobaLine(f)}」のカード画像`}
          className="block h-auto w-full"
        />
      </figure>

      <article
        aria-labelledby="kotoba-title"
        className={`letter-paper ${f.kikkyo === "daidaikichi" ? "letter-paper-gold" : ""} relative flex flex-col gap-5 overflow-hidden rounded-card-lg border border-line px-6 pt-7 pb-6 shadow-md`}
        style={{ borderTop: `6px solid ${KIKKYO_ACCENT[f.kikkyo]}` }}
      >
        <div className="flex items-start justify-between gap-3">
          <p className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${KIKKYO_BADGE[f.kikkyo]}`}>
            <span className="rounded-full bg-white/85 p-1">
              <KikkyoIcon kikkyo={f.kikkyo} className="h-4 w-4" />
            </span>
            {level}
          </p>
          <WaxSeal className="h-14 w-14 shrink-0" />
        </div>
        <h1 id="kotoba-title" className="sr-only">
          {level}の恋みくじ「{kotobaLine(f)}」
        </h1>
        <p className="flex flex-col text-2xl font-extrabold leading-[2.35rem]" aria-hidden="true">
          {f.text.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </p>
        <p className="flex items-center justify-end gap-1 font-display text-sm text-muted-2">
          ことりより
          <Kotori mood="happy" carry="none" className="h-9 w-11" />
        </p>
      </article>

      <section aria-labelledby="tags" className="flex flex-col gap-3">
        <h2 id="tags" className="text-lg font-extrabold">この言葉のタグ</h2>
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link
              href={kotobaHref({ kikkyo: f.kikkyo })}
              className="tap inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-bold text-primary-text hover:bg-soft"
            >
              <KikkyoIcon kikkyo={f.kikkyo} className="h-4 w-4" />
              {level}
            </Link>
          </li>
          {statuses.map((st) => (
            <li key={st.id}>
              <Link
                href={kotobaHref({ status: st.id })}
                className="tap inline-flex items-center rounded-full border border-line bg-surface px-4 text-sm text-primary-text hover:bg-soft"
              >
                {st.label}
              </Link>
            </li>
          ))}
          {statuses.length === 0 && (
            <li>
              <Link
                href="/kotoba"
                className="tap inline-flex items-center rounded-full border border-line bg-surface px-4 text-sm text-primary-text hover:bg-soft"
              >
                どんな恋の状況にも
              </Link>
            </li>
          )}
          <li>
            <Link
              href="/kotoba"
              className="tap inline-flex items-center rounded-full border border-line bg-surface px-4 text-sm text-primary-text hover:bg-soft"
            >
              性別を問わず・みんなへ
            </Link>
          </li>
        </ul>
      </section>

      {f.kaisetsu && f.kaisetsu.length > 0 && (
        <section aria-labelledby="kaisetsu" className="flex flex-col gap-2 rounded-card border border-line bg-surface p-5">
          <h2 id="kaisetsu" className="text-lg font-extrabold">解説</h2>
          {f.kaisetsu.map((k) => (
            <p key={k} className="text-sm">{k}</p>
          ))}
        </section>
      )}

      <section aria-labelledby="next-step" className="flex flex-col gap-2 rounded-card border border-line bg-soft p-5">
        <h2 id="next-step" className="text-lg font-extrabold">次の一歩</h2>
        <p className="text-sm">{f.next_step}</p>
      </section>

      <section aria-labelledby="about" className="flex flex-col gap-2 rounded-card border border-line bg-surface p-5">
        <h2 id="about" className="text-lg font-extrabold">この言葉について</h2>
        {about.paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-sm leading-7">{paragraph}</p>
        ))}
        {about.statusNotes.length > 0 && (
          <ul className="flex flex-col gap-2">
            {about.statusNotes.map((note) => (
              <li key={note.label} className="rounded-card-sm bg-soft p-3 text-sm leading-7">
                <span className="mr-2 font-bold">{note.label}のあなたへ</span>
                {note.text}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="status" className="flex flex-col gap-3">
        <h2 id="status" className="text-lg font-extrabold">この言葉が届きやすい恋の状況</h2>
        <ul className="flex flex-wrap gap-2">
          {statuses.length === 0 ? (
            <li className="rounded-full border border-line px-3 py-1 text-sm text-muted-2">どんな恋の状況にも</li>
          ) : (
            statuses.map((s) => (
              <li key={s.id}>
                <Link
                  href={kotobaHref({ status: s.id })}
                  className="tap inline-flex items-center rounded-full border border-line bg-surface px-4 text-sm text-primary-text hover:bg-soft"
                >
                  {s.label}
                </Link>
              </li>
            ))
          )}
        </ul>
      </section>

      <section aria-labelledby="similar" className="flex flex-col gap-3">
        <h2 id="similar" className="text-lg font-extrabold">似ている言葉</h2>
        <ul className="flex flex-col gap-2">
          {similar.map((s) => (
            <li key={s.id}>
              <Link
                href={`/kotoba/${s.id}`}
                className="tap flex items-center gap-3 rounded-card border border-line bg-surface px-4 py-3 hover:bg-soft"
              >
                <KikkyoIcon kikkyo={s.kikkyo} className="h-5 w-5 shrink-0" />
                <span className="text-xs font-bold text-muted-2">{KIKKYO_LABEL[s.kikkyo]}</span>
                <span className="text-sm">{kotobaLine(s)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-col items-center gap-2 rounded-card-lg border border-line bg-soft p-6 text-center">
        <p className="text-sm text-muted">今日のあなたには、どんな言葉が届くかな。</p>
        <DrawStartLink
          href="/draw"
          source="kotoba"
          className="tap flex w-full items-center justify-center rounded-full bg-primary px-8 text-base font-bold text-white hover:bg-primary-dark sm:w-auto"
        >
          恋みくじをひく
        </DrawStartLink>
        <KotobaShareButton title={`${kotobaTitle(f)}｜${SITE_NAME}`} text={`${level}の恋みくじ「${kotobaLine(f)}」`} />
        <Link href="/kotoba" className="tap flex items-center text-sm text-primary-text underline-offset-4 hover:underline">
          ほかの言葉を見る
        </Link>
      </div>

      <UpdatedDate page="kotoba" />
    </div>
  );
}
