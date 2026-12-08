import Link from "next/link";
import { ConsentSettingsButton } from "./ConsentAndAnalytics";
import { featureNav, footerNav } from "./nav-items";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-line bg-soft/60">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <nav aria-label="楽しむ" className="mb-6">
          <p className="mb-1 text-xs font-bold text-muted-2">楽しむ</p>
          <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-3 md:grid-cols-4">
            {featureNav.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  prefetch={false}
                  className="tap flex items-center text-sm text-muted-2 underline-offset-4 hover:text-primary-text hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="サイト情報">
          <p className="mb-1 text-xs font-bold text-muted-2">サイト情報</p>
          <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-3 md:grid-cols-4">
            {footerNav.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  // No prefetch: each prefetch is a Worker request (free plan: 100k/day)
                  prefetch={false}
                  className="tap flex items-center text-sm text-muted-2 underline-offset-4 hover:text-primary-text hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <ConsentSettingsButton />
            </li>
          </ul>
        </nav>
        <p className="mt-6 text-xs text-muted">
          恋みくじはエンターテインメントです。結果は未来を約束するものではありません。
        </p>
        <p className="mt-2 text-xs text-muted">© 2026 恋ことみくじ</p>
      </div>
    </footer>
  );
}
