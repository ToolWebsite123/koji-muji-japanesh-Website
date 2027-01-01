import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import DailySeiza from "@/components/DailySeiza";
import GuideSteps from "@/components/GuideSteps";
import FaqList from "@/components/FaqList";
import { Section } from "@/components/HomeContent";
import Kotori from "@/components/Kotori";
import UpdatedDate from "@/components/UpdatedDate";
import { SEIZA_DISCLAIMER } from "@/lib/daily-seiza";
import { OG_PAGES } from "@/lib/og-manifest";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { toolPageJsonLd, withSeo } from "@/lib/seo";
import { STAR_SIGNS } from "@/lib/tanjoubi";
import { fortuneDay } from "@/lib/time";

// Dynamic (audit Medium): the server renders today's ranking — 1位
// included — into the first HTML, so it is readable without JavaScript
// and citable by AI crawlers. A prerendered/edge-cached copy would bake
// in the build day instead, so /seiza must stay out of the public
// edge-cache list (lib/cache-headers.ts PUBLIC_PAGES).
export const dynamic = "force-dynamic";

const DESCRIPTION =
  "星座占いは、12星座の今日の恋愛運を1位から12位までランキングで読める無料の占いです。自分の星座を選ぶと、今日の読みものと小さな一歩、ラッキーカラーが分かります。登録不要です。";

// Main keyword 星座占い / 今日の恋愛運 (Phase D).
export function generateMetadata(): Metadata {
  return withSeo("/seiza", {
    title: "星座占い｜12星座・今日の恋愛運ランキング｜恋ことみくじ",
    description: DESCRIPTION,
  }, OG_PAGES["seiza"]);
}

const FAQ = [
  {
    q: "星座占いは無料ですか？",
    a: "はい、無料です。会員登録もログインもなく、自分の星座を選ぶだけで今日の恋愛運が読めます。選んだ星座は送信も保存もされません。",
  },
  {
    q: "ランキングはいつ切りかわりますか？",
    a: "日本時間の朝4時に切りかわります。同じ日なら何度開いても同じランキングで、朝4時を過ぎると新しい日の順位になります。",
  },
  {
    q: "12位だと恋愛運が悪いということですか？",
    a: "いいえ。順位が低めの日は「ゆっくり整える日」という目安です。恋をがんばるより心と体を休めることで、明日のあなたがもっと魅力になります。星座で恋の結果が決まるわけではありません。",
  },
  {
    q: "自分の星座が分からない場合はどうすればいいですか？",
    a: "誕生日の月と日から下の一覧で確かめられます。誕生日占いのページでは、星座ごとの恋愛の傾向とアドバイスも無料で読めます。",
  },
];

export default function SeizaPage() {
  const jsonLd = toolPageJsonLd({
    path: "/seiza",
    name: "星座占い｜12星座・今日の恋愛運ランキング",
    description: DESCRIPTION,
    dateModified: CONTENT_UPDATED.seiza,
    breadcrumb: [
      { name: "恋ことみくじ", path: "/" },
      { name: "星座占い（今日の恋愛運）", path: "/seiza" },
    ],
    faq: FAQ,
  });
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "星座占い（今日の恋愛運）" }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="flex flex-col items-center gap-3 text-center">
        <Kotori mood="smile" carry="letter" className="h-16 w-20" />
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">星座占い</span>
          12星座・今日の恋愛運
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          星座占いは、12星座の今日の恋愛運を1位から12位までのランキングで読める、無料の占いです。自分の星座を選ぶと、今日の読みものと小さな一歩、ラッキーカラーが分かります。
        </p>
      </header>

      <DailySeiza initialDay={fortuneDay()} />

      <GuideSteps slug="tanjoubi-seiza" />

      <div className="flex flex-col gap-12">
        <Section id="ichiran" title="12星座の一覧">
          <p>
            自分の星座は誕生日の月と日で決まります。境目の日に生まれた人は、どちらの星座の読みものも楽しんでみてください。
          </p>
          <table className="content-table">
            <thead>
              <tr>
                <th scope="col">星座</th>
                <th scope="col">期間</th>
                <th scope="col">恋愛のキーワード</th>
              </tr>
            </thead>
            <tbody>
              {STAR_SIGNS.map((sign) => (
                <tr key={sign.id}>
                  <th scope="row">
                    <span aria-hidden="true">{sign.symbol}</span> {sign.name}
                  </th>
                  <td data-label="期間">{sign.dates}</td>
                  <td data-label="恋愛のキーワード">{sign.keyword}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
        <Section id="tanoshimikata" title="今日の恋愛運の楽しみ方">
          <p>
            ランキングは日付から決まる遊びの目安で、同じ日は誰が見ても同じ順位です。気になる人の星座の順位も一緒に見て、今日の小さな一歩を試してみてください。{SEIZA_DISCLAIMER}
          </p>
          <p>
            星座ごとの恋愛の傾向は
            <Link href="/tanjoubi" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
              誕生日占い
            </Link>
            、ふたりの相性は
            <Link href="/aisho" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
              ふたり相性みくじ
            </Link>
            で無料で読めます。今日の恋みくじをまだ引いていない人は、
            <Link href="/draw" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
              恋みくじをひく
            </Link>
            からどうぞ。
          </p>
        </Section>
        <Section id="faq" title="よくある質問">
          <FaqList items={FAQ} />
        </Section>
        <UpdatedDate page="seiza" />
      </div>
    </div>
  );
}
