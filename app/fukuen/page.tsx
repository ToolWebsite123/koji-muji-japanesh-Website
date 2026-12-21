import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "next/link";
import FukuenContent from "@/components/FukuenContent";
import Kotori from "@/components/Kotori";
import { OmikujiIcon } from "@/components/icons";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import { getWorryTheme } from "@/lib/worry";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

// Meta + body from the SEO process doc (2026-12-20): main keyword
// 復縁占い (tab "14 Fukuen", 14,800/mo, 86 seeds). The other 11 SEO pages
// keep their own keywords; this page only links to them.
export function generateMetadata(): Metadata {
  return withSeo("/fukuen", {
    title: "復縁占い｜元彼とやり直せるか気になる日の無料恋みくじ｜恋ことみくじ",
    description:
      "復縁占いは、「復縁したい」を選んだ状態で一日ひとつ引ける無料の恋みくじです。運勢と言葉、解説、次の一歩が届きます。登録不要で、連絡するか迷う日の目安に使えます。中学生・高校生もそのまま使えます。",
  }, OG_PAGES["fukuen"]);
}

// Guide + tool page, like the worry pages but full-width with SEO body:
// hero, the draw CTA with 復縁したい preselected (/draw?status=fukuen),
// the worry guide cards (lib/worry.ts), then FukuenContent.
export default function FukuenPage() {
  const theme = getWorryTheme("fukuen");

  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "復縁占い" }]} />
      <header className="flex flex-col items-center gap-3 text-center">
        <Kotori mood="smile" carry="letter" className="h-16 w-20" />
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">復縁占い</span>
          元彼とやり直せるか気になる日の恋みくじ
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          復縁占いは、別れた相手のことを思いながら一日ひとつ引ける、無料の恋みくじです。「復縁したい」を選んだ状態で開くので、運勢と言葉、解説、今日の次の一歩があなたの状況に合わせて届きます。登録もログインもいりません。
        </p>
        <p className="text-sm text-muted">
          結果の読み方は
          <a href="#kekka" className="font-bold text-primary-text underline underline-offset-4">
            結果でわかること
          </a>
          にまとめました。連絡していいか迷うときは
          <a href="#renraku" className="font-bold text-primary-text underline underline-offset-4">
            連絡の前に確かめること
          </a>
          も読んでください。
        </p>
        <Link
          href="/draw?status=fukuen"
          prefetch={false}
          className="tap flex w-full max-w-[560px] items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark"
        >
          <OmikujiIcon className="h-6 w-6" />
          復縁したいで恋みくじをひく
        </Link>
        <p className="text-xs text-muted">一日ひとつ、日本時間の朝4時に切りかわります。今日もう引いた人は、今日の結果が表示されます。</p>
      </header>

      {theme ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <section aria-labelledby="feelings-title" className="rounded-card-lg border border-line bg-surface p-5">
            <h2 id="feelings-title" className="font-display text-lg font-extrabold">
              こんな気持ち、ありませんか
            </h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed">
              {theme.feelings.map((f) => (
                <li key={f} className="flex gap-2">
                  <span aria-hidden="true" className="text-primary-text">
                    ・
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="steps-title" className="rounded-card-lg bg-soft p-5">
            <h2 id="steps-title" className="font-display text-lg font-extrabold">
              やさしい小さな一歩
            </h2>
            <ol className="mt-3 flex flex-col gap-3 text-sm leading-relaxed">
              {theme.steps.map((s, i) => (
                <li key={s} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface font-display font-extrabold text-primary-text"
                  >
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm leading-relaxed text-muted">{theme.note}</p>
          </section>
        </div>
      ) : null}

      <FukuenContent />
    </div>
  );
}
