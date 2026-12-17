import Link from "next/link";
import Kotori from "@/components/Kotori";
import { WORRY_THEMES } from "@/lib/worry";

// Worry-theme guidance index. Reached from internal links only for now:
// no metadata/sitemap entry yet (owner deferred SEO work).
export default function WorryIndexPage() {
  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <Kotori mood="smile" carry="letter" className="h-16 w-20" />
        <h1 className="text-2xl font-extrabold">いまの気持ちに寄りそう言葉</h1>
        <p className="text-sm text-muted">
          片思い、返信待ち、交際中……いまの恋の状況に合わせた、
          <br />
          やさしい読みものと小さな一歩をまとめました。
        </p>
      </header>
      <ul className="grid gap-3 sm:grid-cols-2">
        {WORRY_THEMES.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/worry/${t.slug}`}
              prefetch={false}
              className="group flex h-full flex-col gap-2 rounded-card-lg border border-line bg-surface p-5 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="flex items-start justify-between gap-2">
                <span className="font-display text-lg font-extrabold group-hover:text-primary-text">{t.title}</span>
                <span aria-hidden="true" className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </span>
              <span className="text-sm text-muted">{t.lead}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-center text-xs text-muted">
        読みものは楽しむためのものです。恋の決断は、あなたの気持ちを大切に。
      </p>
    </div>
  );
}
