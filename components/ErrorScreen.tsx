import Link from "next/link";
import Kotori from "./Kotori";

// Shared look for the 404 and error pages: big mark, heading, kind text, actions, helpful links
const HELP_LINKS = [
  { href: "/draw", label: "恋みくじをひく" },
  { href: "/calendar", label: "恋みくじカレンダー" },
  { href: "/words", label: "恋の言葉辞典" },
  { href: "/faq", label: "よくある質問" },
] as const;

export default function ErrorScreen({
  mark,
  title,
  children,
  actions,
}: {
  mark: string;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-[480px] flex-col items-center gap-4 px-4 py-14 text-center">
      {/* ことり looks a little lost, too */}
      <Kotori mood="worried" className="h-auto w-28" />
      <p
        aria-hidden="true"
        className="font-display text-5xl font-extrabold text-primary-text"
      >
        {mark}
      </p>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <div className="text-balance text-muted">{children}</div>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {actions}
        <Link
          href="/"
          prefetch={false}
          className="tap inline-flex items-center rounded-full bg-primary px-8 py-3 font-bold text-white transition-colors hover:bg-primary-dark"
        >
          トップへ戻る
        </Link>
      </div>
      <nav
        aria-label="よく使われるページ"
        className="mt-6 w-full rounded-2xl border border-line bg-surface p-4"
      >
        <p className="mb-2 text-sm font-bold">こちらもどうぞ</p>
        <ul className="grid grid-cols-2 gap-2">
          {HELP_LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                prefetch={false}
                className="tap flex items-center justify-center rounded-xl bg-soft px-2 text-sm text-primary-text underline-offset-4 hover:underline"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
