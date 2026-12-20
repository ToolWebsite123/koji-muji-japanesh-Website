import Link from "next/link";
import { ConsentSettingsButton } from "./ConsentAndAnalytics";
import Kotori from "./Kotori";
import { footerNav } from "./nav-items";

const linkClass =
  "tap group flex items-center gap-2 text-sm text-muted underline-offset-4 transition-colors hover:text-primary-text hover:underline";

// Footer groups: every content page is one click away from any page.
const toolNav = [
  { href: "/draw", label: "恋みくじをひく" },
  { href: "/aisho", label: "ふたり相性みくじ（相性占い）" },
  { href: "/signs", label: "脈あり診断" },
  { href: "/love-type", label: "恋愛タイプ診断" },
  { href: "/soulmate", label: "運命の人占い（ソウルメイト）" },
  { href: "/kataomoi", label: "片思い占い" },
  { href: "/fukuen", label: "復縁占い" },
  { href: "/calendar", label: "大安カレンダー" },
] as const;

const guideNav = [
  { href: "/shinnen", label: "新年の恋みくじ" },
  { href: "/season", label: "季節の恋みくじ" },
  { href: "/print", label: "おみくじ手作り・印刷" },
  { href: "/words", label: "恋愛用語辞典" },
  { href: "/kotoba", label: "恋みくじの言葉" },
  { href: "/worry", label: "悩み別の恋みくじ" },
  { href: "/collection", label: "恋みくじ図鑑" },
  { href: "/diary", label: "恋の日記" },
  { href: "/history", label: "履歴" },
  { href: "/post", label: "みんなの恋の声" },
  { href: "/voice", label: "みんなの声ボード" },
  { href: "/tools", label: "占い・診断いちらん" },
] as const;

function FooterNav({ label, items }: { label: string; items: readonly { href: string; label: string }[] }) {
  return (
    <nav aria-label={label}>
      <p className="footer-heading">{label}</p>
      <ul className="grid grid-cols-2 gap-x-4 md:grid-cols-1">
        {items.map(({ href, label: text }) => (
          <li key={href}>
            <Link
              href={href}
              // No prefetch: each prefetch is a Worker request (free plan: 100k/day)
              prefetch={false}
              className={linkClass}
            >
              <span className="footer-dot" aria-hidden="true" />
              {text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer below-fold relative mt-16 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      {/* Gold wave line on top */}
      <svg viewBox="0 0 1200 24" preserveAspectRatio="none" className="absolute inset-x-0 -top-px h-4 w-full" aria-hidden="true">
        <path d="M0 12 C 150 0, 300 24, 450 12 S 750 0, 900 12 S 1100 24, 1200 12" fill="none" className="footer-wave" strokeWidth="1.5" />
      </svg>

      <div className="mx-auto grid max-w-[1920px] gap-10 px-4 pb-8 pt-12 md:px-8 lg:grid-cols-[1.2fr_1fr_1fr_1fr] lg:gap-8">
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

        <FooterNav label="占い・診断ツール" items={toolNav} />
        <FooterNav label="ガイド・楽しむ" items={guideNav} />

        <nav aria-label="サイト情報・法務">
          <p className="footer-heading">サイト情報・法務</p>
          <ul className="grid grid-cols-2 gap-x-4 md:grid-cols-1">
            {footerNav.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} prefetch={false} className={linkClass}>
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
        <div className="mx-auto flex max-w-[1920px] flex-col items-center gap-1 px-4 py-5 text-center text-xs text-muted md:flex-row md:justify-between md:px-8 md:text-left">
          <p>恋みくじ・診断の結果はエンターテインメントです。未来や恋愛の成就を約束するものではありません。大切な判断は、ご自身の気持ちを大事にしてください。</p>
          <p className="whitespace-nowrap">© 2026 恋ことみくじ</p>
        </div>
      </div>
    </footer>
  );
}
