import Link from "next/link";
import DrawStartLink from "@/components/DrawStartLink";
import KikkyoIcon from "@/components/KikkyoIcon";
import KotobaShareButton from "@/components/KotobaShareButton";
import Kotori from "@/components/Kotori";
import ReportButton from "@/components/ugc/ReportButton";
import WaxSeal from "@/components/WaxSeal";
import { KIKKYO_ACCENT, KIKKYO_BADGE, KIKKYO_LABEL } from "@/lib/kikkyo";
import { absoluteUrl, organizationNode } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import {
  userFortuneGenderSuitLabel,
  userFortuneHref,
  userFortuneLine,
  userFortuneSituationLabel,
  type PublicUserFortune,
} from "@/lib/user-fortune";

// One approved みんなの恋ことば message (/kotoba/u<id>), same card
// template as the bundled /kotoba/[id] pages. The card is CSS
// (letter-paper), not a generated image: approved messages arrive
// without a redeploy, so no per-message OG PNG exists; sharing uses the
// site default OG image. Data comes from the 60 s cached lookup in
// lib/user-fortune-list.ts. User text is plain text only (React
// escaping; URLs were rejected at submission, so no user links render).

export function userKotobaTitle(f: PublicUserFortune): string {
  return `「${userFortuneLine(f.body)}」｜${KIKKYO_LABEL[f.level]}のみんなの恋ことば`;
}

export function userKotobaDescription(f: PublicUserFortune): string {
  return `${KIKKYO_LABEL[f.level]}のみんなの恋ことば「${userFortuneLine(f.body)}」。${f.nickname || "ひみつ"}さんから届いた、運営者が確認して公開した恋の言葉です。`;
}

function userKotobaJsonLd(f: PublicUserFortune) {
  const url = absoluteUrl(userFortuneHref(f.id));
  const level = KIKKYO_LABEL[f.level];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "ホーム", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "恋みくじの言葉", item: absoluteUrl("/kotoba") },
          { "@type": "ListItem", position: 3, name: "みんなの恋ことば", item: absoluteUrl("/kotoba#minna-no-kotoba") },
          { "@type": "ListItem", position: 4, name: userFortuneLine(f.body), item: url },
        ],
      },
      {
        "@type": "CreativeWork",
        "@id": `${url}#message`,
        name: userFortuneLine(f.body),
        headline: userKotobaTitle(f),
        description: userKotobaDescription(f),
        genre: level,
        about:
          f.situations.length > 0
            ? f.situations.map((id) => ({ "@type": "Thing", name: userFortuneSituationLabel(id) }))
            : [{ "@type": "Thing", name: "どんな恋の状況にも" }],
        inLanguage: "ja",
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        datePublished: new Date(f.createdAt).toISOString(),
        dateModified: new Date(f.reviewedAt ?? f.createdAt).toISOString(),
        // Honest attribution: a reader wrote this, the operator reviewed
        // and published it. Never claim it as our own fortune.
        author: { "@type": "Person", name: f.nickname || "ひみつ" },
        publisher: { "@id": absoluteUrl("/#organization") },
        isPartOf: { "@id": absoluteUrl("/#website") },
      },
      organizationNode(),
    ],
  };
}

export default function UserKotobaPage({ fortune: f }: { fortune: PublicUserFortune }) {
  const level = KIKKYO_LABEL[f.level];
  const posted = new Date(f.createdAt).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" });
  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-6 px-4 py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(userKotobaJsonLd(f)).replace(/</g, "\\u003c") }}
      />
      <nav aria-label="パンくずリスト" className="text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="inline-flex min-h-6 items-center underline-offset-4 hover:underline">ホーム</Link>
          </li>
          <li aria-hidden="true">›</li>
          <li>
            <Link href="/kotoba" className="inline-flex min-h-6 items-center underline-offset-4 hover:underline">恋みくじの言葉</Link>
          </li>
          <li aria-hidden="true">›</li>
          <li>
            <Link href="/kotoba#minna-no-kotoba" className="inline-flex min-h-6 items-center underline-offset-4 hover:underline">みんなの恋ことば</Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page" className="inline-flex min-h-6 items-center font-bold text-ink/80">
            {userFortuneLine(f.body)}
          </li>
        </ol>
      </nav>

      <article
        aria-labelledby="user-kotoba-title"
        className={`letter-paper ${f.level === "daidaikichi" ? "letter-paper-gold" : ""} relative flex flex-col gap-5 overflow-hidden rounded-card-lg border border-line px-6 pt-7 pb-6 shadow-md`}
        style={{ borderTop: `6px solid ${KIKKYO_ACCENT[f.level]}` }}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${KIKKYO_BADGE[f.level]}`}>
              <span className="rounded-full bg-white/85 p-1">
                <KikkyoIcon kikkyo={f.level} className="h-4 w-4" />
              </span>
              {level}
            </span>
            <span className="inline-flex items-center rounded-full bg-soft px-3 py-1 text-xs font-bold text-primary-text">
              承認済み・みんなの恋ことば
            </span>
          </p>
          <WaxSeal className="h-14 w-14 shrink-0" />
        </div>
        <h1 id="user-kotoba-title" className="sr-only">
          {level}のみんなの恋ことば「{userFortuneLine(f.body)}」
        </h1>
        <p className="flex flex-col text-2xl font-extrabold leading-[2.35rem]" aria-hidden="true">
          {f.body.split("\n").map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </p>
        <p className="flex items-center justify-end gap-1 font-display text-sm text-muted-2">
          {f.nickname || "ひみつ"}さんより・{posted}
          <Kotori mood="happy" carry="none" className="h-9 w-11" />
        </p>
      </article>

      <section aria-labelledby="user-kotoba-tags" className="flex flex-col gap-3">
        <h2 id="user-kotoba-tags" className="text-lg font-extrabold">この言葉のタグ</h2>
        <ul className="flex flex-wrap gap-2">
          <li className="tap inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-bold text-primary-text">
            <KikkyoIcon kikkyo={f.level} className="h-4 w-4" />
            {level}
          </li>
          {f.situations.length === 0 ? (
            <li className="tap inline-flex items-center rounded-full border border-line bg-surface px-4 text-sm text-primary-text">
              どんな恋の状況にも
            </li>
          ) : (
            f.situations.map((id) => (
              <li key={id} className="tap inline-flex items-center rounded-full border border-line bg-surface px-4 text-sm text-primary-text">
                {userFortuneSituationLabel(id)}
              </li>
            ))
          )}
          <li className="tap inline-flex items-center rounded-full border border-line bg-surface px-4 text-sm text-primary-text">
            {userFortuneGenderSuitLabel(f.genderSuit)}
          </li>
        </ul>
        <p className="text-sm text-muted">
          読者の方が送ってくれた言葉を、運営者が確認して公開しています。恋みくじの抽選には入っていません。
        </p>
        <div>
          <ReportButton kind="kotoba" id={f.id} />
        </div>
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
        <KotobaShareButton title={`${userKotobaTitle(f)}｜${SITE_NAME}`} text={`${level}のみんなの恋ことば「${userFortuneLine(f.body)}」`} />
        <Link href="/post?tab=fortune" className="tap flex items-center text-sm text-primary-text underline-offset-4 hover:underline">
          あなたの恋ことばも送ってみる
        </Link>
        <Link href="/kotoba#minna-no-kotoba" className="tap flex items-center text-sm text-primary-text underline-offset-4 hover:underline">
          みんなの恋ことばを見る
        </Link>
      </div>
    </div>
  );
}
