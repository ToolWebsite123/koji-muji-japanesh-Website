import Link from "next/link";
import { ConsentSettingsButton } from "./ConsentAndAnalytics";
import Kotori from "./Kotori";
import CopyrightYear from "./CopyrightYear";
import { OPERATOR } from "@/lib/site";

// Named class in app/globals.css (same styles, far fewer HTML bytes per link)
const linkClass = "footer-link";

// Slim footer (owner request 2026-12-20; Group D item 5 adds history,
// post-a-fortune, approved fortunes and all-tools to the info row):
// only the main tools and site info,
// including the legal pages /external and /disclaimer in the small info row
// (audit issue 5: they must stay one click away from every page).
// Every other page stays reachable from the header, /tools and in-page links.
const toolNav = [
  { href: "/draw", label: "恋みくじ" },
  { href: "/aisho", label: "相性占い" },
  { href: "/signs", label: "脈あり診断" },
  { href: "/love-type", label: "恋愛タイプ診断" },
  { href: "/soulmate", label: "運命の人占い" },
  { href: "/kataomoi", label: "片思い占い" },
  { href: "/fukuen", label: "復縁占い" },
  { href: "/enkyori", label: "遠距離恋愛占い" },
  { href: "/ketsueki", label: "血液型相性" },
  { href: "/season", label: "季節の恋みくじ" },
  { href: "/print", label: "印刷できる恋みくじ" },
  { href: "/worry", label: "恋の悩みガイド" },
  { href: "/calendar", label: "大安カレンダー" },
  { href: "/tarot", label: "恋愛タロット" },
  { href: "/tanjoubi", label: "誕生日占い" },
  { href: "/jinja", label: "縁結び神社" },
  { href: "/omikuji-junban", label: "おみくじ順番" },
  { href: "/seiza", label: "今日の星座恋愛運" },
  { href: "/column", label: "恋のコラム" },
  { href: "/ema", label: "恋の絵馬" },
] as const;

const infoNav = [
  { href: "/tools", label: "すべてのツール" },
  { href: "/news", label: "お知らせ" },
  { href: "/guide", label: "使い方ガイド" },
  { href: "/history", label: "恋みくじ履歴" },
  { href: "/post?tab=fortune", label: "恋ことばを投稿" },
  { href: "/kotoba#minna-no-kotoba", label: "みんなの恋ことば" },
  { href: "/faq", label: "よくある質問" },
  { href: "/about-mikuji", label: "恋ことみくじのしくみ" },
  { href: "/contact", label: "お問い合わせ" },
  { href: "/about", label: "運営者情報" },
  { href: "/terms", label: "利用規約" },
  { href: "/privacy", label: "プライバシーポリシー" },
  { href: "/external", label: "外部送信ポリシー" },
  { href: "/disclaimer", label: "免責事項" },
] as const;

function FooterNav({
  label,
  items,
  children,
}: {
  label: string;
  items: readonly { href: string; label: string }[];
  children?: React.ReactNode;
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-x-1">
      <span className="footer-heading">{label}</span>
      <ul className="flex flex-wrap items-center">
        {items.map(({ href, label: text }) => (
          <li key={href}>
            <Link
              href={href}
              // No prefetch: each prefetch is a Worker request (free plan: 100k/day)
              prefetch={false}
              className={linkClass}
            >
              {text}
            </Link>
          </li>
        ))}
        {children}
      </ul>
    </nav>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer below-fold relative mt-10 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      {/* Gold wave line on top */}
      <svg viewBox="0 0 1200 24" preserveAspectRatio="none" className="absolute inset-x-0 -top-px h-4 w-full" aria-hidden="true">
        <path d="M0 12 C 150 0, 300 24, 450 12 S 750 0, 900 12 S 1100 24, 1200 12" fill="none" className="footer-wave" strokeWidth="1.5" />
      </svg>

      <div className="mx-auto flex max-w-[1920px] flex-col gap-1 px-4 pb-3 pt-6 md:px-8">
        {/* Brand: name + one short line */}
        <div className="flex items-center gap-2">
          <Kotori mood="smile" carry="letter" className="h-9 w-10" />
          <p translate="no" className="notranslate whitespace-nowrap font-display text-xl font-extrabold tracking-wide text-ink">
            恋ことみくじ
          </p>
          <p className="text-xs text-muted">無料・登録なしの恋みくじ</p>
        </div>

        <FooterNav label="占い・診断" items={toolNav} />

        {/* The cookie-settings button sits in the same list so it packs onto
            the last link line on phones instead of adding its own row */}
        <div className="[&_button]:px-2 [&_button]:text-[13px]">
          <FooterNav label="サイト情報" items={infoNav}>
            <li>
              <ConsentSettingsButton />
            </li>
          </FooterNav>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1920px] flex-col items-center gap-0.5 px-4 py-3 text-center text-xs text-muted md:flex-row md:justify-between md:px-8 md:text-left">
          <p>結果はエンターテインメントです。未来を約束するものではありません。</p>
          <p className="whitespace-nowrap">© <CopyrightYear /> 恋ことみくじ｜<a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a></p>
        </div>
      </div>
    </footer>
  );
}
