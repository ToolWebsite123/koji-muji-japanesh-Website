import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import EnkyoriContent from "@/components/EnkyoriContent";
import Kotori from "@/components/Kotori";
import { OmikujiIcon } from "@/components/icons";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import { getWorryTheme } from "@/lib/worry";

export const dynamic = "force-static";

// Main keyword 遠距離恋愛占い (Phase A). Guide angle stays on
// /worry/enkyori; this page is the tool page (cannibalization rule).
export function generateMetadata(): Metadata {
  return withSeo("/enkyori", {
    title: "遠距離恋愛占い｜会えない日の無料恋みくじ診断｜恋ことみくじ",
    description:
      "遠距離恋愛占いは、「遠距離恋愛中」を選んだ状態で一日ひとつ引ける無料の恋みくじです。運勢と言葉、解説、次の一歩が届きます。登録不要で、会えない日の気持ちを整える目安に使えます。",
  }, OG_PAGES["enkyori"]);
}

export default function EnkyoriPage() {
  const theme = getWorryTheme("enkyori");
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "遠距離恋愛占い" }]} />
      <header className="flex flex-col items-center gap-3 text-center">
        <Kotori mood="smile" carry="letter" className="h-16 w-20" />
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">遠距離恋愛占い</span>
          会えない日の恋みくじ
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          遠距離恋愛占いは、離れて暮らす相手のことを思いながら一日ひとつ引ける、無料の恋みくじです。「遠距離恋愛中」を選んだ状態で開くので、運勢と言葉、解説、今日の次の一歩があなたの状況に合わせて届きます。登録もログインもいりません。
        </p>
        <Link
          href="/draw?status=enkyori"
          prefetch={false}
          className="tap flex w-full max-w-[560px] items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark"
        >
          <OmikujiIcon className="h-6 w-6" />
          遠距離恋愛中で恋みくじをひく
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

      <EnkyoriContent />
    </div>
  );
}
