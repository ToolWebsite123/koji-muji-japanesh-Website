import Link from "next/link";
import { ConsentSettingsButton } from "./ConsentAndAnalytics";
import Kotori from "./Kotori";
import { featureNav, footerNav } from "./nav-items";

const linkClass =
  "tap group flex items-center gap-2 text-sm text-muted underline-offset-4 transition-colors hover:text-primary-text hover:underline";

export default function Footer() {
  return (
    <footer className="site-footer below-fold relative mt-16 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      {/* Gold wave line on top */}
      <svg viewBox="0 0 1200 24" preserveAspectRatio="none" className="absolute inset-x-0 -top-px h-4 w-full" aria-hidden="true">
        <path d="M0 12 C 150 0, 300 24, 450 12 S 750 0, 900 12 S 1100 24, 1200 12" fill="none" className="footer-wave" strokeWidth="1.5" />
      </svg>

      <div className="mx-auto grid max-w-[1920px] gap-10 px-4 md:px-8 pb-8 pt-12 md:grid-cols-[1.3fr_1fr_1fr] md:gap-8">
        {/* Brand */}
        <div className="flex flex-col items-center gap-4 text-center md:items-start md:text-left">
          <div className="flex items-center gap-3">
            <Kotori mood="smile" carry="letter" className="h-12 w-14" />
            <p translate="no" className="notranslate whitespace-nowrap font-display text-2xl font-extrabold tracking-wide text-ink">
              恋ことみくじ
            </p>
          </div>
          <p className="text-sm leading-relaxed text-muted">
            ことりが毎日、あなたへの恋文を届けます。
            <br />
            一日ひとつ、やさしい恋みくじ。
          </p>
          <ul className="flex flex-wrap justify-center gap-2 text-xs md:justify-start" aria-label="特徴">
            {["無料", "登録なし", "一日ひとつ"].map((t) => (
              <li key={t} className="rounded-full border border-line px-3 py-1 text-muted-2">
                {t}
              </li>
            ))}
          </ul>
          <Link
            href="/draw"
            prefetch={false}
            className="tap inline-flex items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-white transition-colors hover:bg-primary-dark"
          >
            今日の恋文をうけとる
          </Link>
        </div>

        <nav aria-label="楽しむ">
          <p className="footer-heading">楽しむ</p>
          <ul className="grid grid-cols-2 gap-x-4 md:grid-cols-1">
            {featureNav.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} prefetch={false} className={linkClass}>
                  <span className="footer-dot" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="サイト情報">
          <p className="footer-heading">サイト情報</p>
          <ul className="grid grid-cols-2 gap-x-4 md:grid-cols-1">
            {footerNav.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  // No prefetch: each prefetch is a Worker request (free plan: 100k/day)
                  prefetch={false}
                  className={linkClass}
                >
                  <span className="footer-dot" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <ConsentSettingsButton />
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1920px] flex-col items-center gap-1 px-4 md:px-8 py-5 text-center text-xs text-muted md:flex-row md:justify-between md:text-left">
          <p>恋みくじはエンターテインメントです。結果は未来を約束するものではありません。</p>
          <p className="whitespace-nowrap">© 2026 恋ことみくじ</p>
        </div>
      </div>
    </footer>
  );
}
