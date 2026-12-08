import { CalendarIcon, HistoryIcon, HomeIcon, OmikujiIcon } from "./icons";

// Main navigation (used by Header on desktop and BottomNav on mobile)
export const mainNav = [
  { href: "/", label: "ホーム", Icon: HomeIcon },
  { href: "/draw", label: "恋みくじ", Icon: OmikujiIcon },
  { href: "/history", label: "履歴", Icon: HistoryIcon },
  { href: "/calendar", label: "カレンダー", Icon: CalendarIcon },
] as const;

// Legal and help pages (PRD F8: every page reachable from the footer in 1 click)
export const footerNav = [
  { href: "/about-mikuji", label: "恋ことみくじのしくみ" },
  { href: "/faq", label: "よくある質問" },
  { href: "/contact", label: "お問い合わせ" },
  { href: "/about", label: "運営者情報" },
  { href: "/terms", label: "利用規約" },
  { href: "/privacy", label: "プライバシーポリシー" },
  { href: "/external", label: "外部送信ポリシー" },
  { href: "/disclaimer", label: "免責事項" },
] as const;

// True when the current path belongs to this nav item
export function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
