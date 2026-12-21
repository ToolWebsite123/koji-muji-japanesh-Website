import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Kotori from "@/components/Kotori";
import { OmikujiIcon } from "@/components/icons";
import { withSeo } from "@/lib/seo";
import { WORRY_INDEXABLE } from "@/lib/seo-pages";
import { getWorryTheme, WORRY_THEMES } from "@/lib/worry";

// One guidance page per love situation, each with its own guide-angle
// title/description/canonical. Kataomoi/fukuen guides do not target
// 片思い占い / 復縁占い (the main tool pages own those keywords); they
// link to the main page prominently instead of redirecting, because the
// guide route is still linked as reading from the main pages and index.
// Every theme page is prerendered at build time and edge-cached; an
// unknown slug is a plain 404, never a per-request render.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return WORRY_THEMES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const theme = getWorryTheme(slug);
  if (!theme) return {};
  return withSeo(`/worry/${theme.slug}`, {
    title: theme.metaTitle,
    description: theme.metaDescription,
    ...(WORRY_INDEXABLE ? {} : { robots: { index: false, follow: true } }),
  });
}

export default async function WorryThemePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const theme = getWorryTheme(slug);
  if (!theme) notFound();

  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <Kotori mood="smile" carry="letter" className="h-16 w-20" />
        <h1 className="text-2xl font-extrabold">{theme.title}</h1>
        <p className="text-left text-sm leading-relaxed text-muted sm:text-center">{theme.lead}</p>
      </header>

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

      {theme.mainPage ? (
        <Link
          href={theme.mainPage.href}
          prefetch={false}
          className="flex flex-col items-center gap-1 rounded-card-lg border-2 border-primary bg-soft px-5 py-4 text-center transition-colors hover:bg-surface"
        >
          <span className="font-display text-lg font-extrabold text-primary-text">{theme.mainPage.label}はこちら →</span>
          <span className="text-sm text-muted">{theme.mainPage.text}</span>
        </Link>
      ) : null}

      <Link
        href={`/draw?status=${theme.statusId}`}
        prefetch={false}
        className="tap flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark"
      >
        <OmikujiIcon className="h-6 w-6" />
        この気持ちで恋みくじをひく
      </Link>

      <nav aria-label="関連ページ" className="flex flex-wrap justify-center gap-2">
        {theme.links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            prefetch={false}
            className="tap rounded-full border border-line bg-surface px-4 py-2 text-sm font-bold transition-colors hover:bg-soft"
          >
            {l.label} →
          </Link>
        ))}
        <Link
          href="/worry"
          prefetch={false}
          className="tap rounded-full border border-line bg-surface px-4 py-2 text-sm font-bold transition-colors hover:bg-soft"
        >
          ほかの気持ちも見る →
        </Link>
      </nav>
    </div>
  );
}
