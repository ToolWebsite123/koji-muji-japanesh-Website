import { CalendarIcon, HistoryIcon, HomeIcon, OmikujiIcon } from "./icons";

// Main navigation (used by Header on desktop and BottomNav on mobile)
export const mainNav = [
  { href: "/", label: "ホーム", Icon: HomeIcon },
  { href: "/draw", label: "恋みくじ", Icon: OmikujiIcon },
  { href: "/history", label: "履歴", Icon: HistoryIcon },
  { href: "/calendar", label: "カレンダー", Icon: CalendarIcon },
] as const;

// Extra links in the header (wide screens) and first in the phone menu.
// /ema and /shinnen live here (2027-01-02) so both are visible in the
// desktop header nav and at the top of the phone menu, not only in the
// footer / home cards / tools hub.
export const headerNav = [
  { href: "/tools", label: "占い・診断" },
  { href: "/aisho", label: "相性みくじ" },
  { href: "/signs", label: "脈ありサイン" },
  { href: "/ema", label: "恋の絵馬" },
  { href: "/shinnen", label: "新年恋みくじ" },
  { href: "/voice", label: "みんなの声" },
] as const;

// The rest of the menu (phones and tablets)
export const menuNav = [
  { href: "/signs/line", label: "脈あり LINEサイン" },
  { href: "/signs/shokuba", label: "職場 脈ありサイン" },
  { href: "/love-type", label: "恋愛タイプ診断" },
  { href: "/love-type/aisho", label: "恋愛タイプ相性" },
  { href: "/soulmate", label: "ソウルメイト診断" },
  { href: "/season", label: "季節の恋みくじ" },
  { href: "/print", label: "印刷できる恋みくじ" },
  { href: "/worry", label: "恋の悩みガイド" },
  { href: "/post", label: "みんなの恋の声" },
  { href: "/words", label: "恋の言葉辞典" },
  { href: "/tarot", label: "恋愛タロット" },
  { href: "/tanjoubi", label: "誕生日占い" },
  { href: "/omikuji-junban", label: "おみくじ順番" },
  { href: "/jinja", label: "縁結び神社" },
  { href: "/kotoba", label: "恋みくじの言葉" },
  { href: "/collection", label: "恋みくじ図鑑" },
  { href: "/diary", label: "恋日記" },
  { href: "/about-mikuji", label: "しくみ" },
  { href: "/faq", label: "よくある質問" },
] as const;

// Everything else to enjoy (home page cards + footer). All free, no login.
export const featureNav = [
  { href: "/aisho", label: "ふたり相性みくじ", text: "ふたりの名前で、今日の相性を" },
  { href: "/signs", label: "脈ありサインチェック", text: "10の質問で、恋の空気をチェック" },
  { href: "/words", label: "恋の言葉辞典", text: "恋の言葉を、やさしく解説" },
  { href: "/post", label: "みんなの恋の声", text: "匿名の恋のひとことを読む・書く" },
  { href: "/collection", label: "恋みくじ図鑑", text: "出会ったみくじと、つづけた日数" },
  { href: "/diary", label: "恋日記", text: "気持ちを一行だけ、端末に残す" },
  { href: "/voice", label: "みんなの声ボード", text: "ほしい機能をリクエスト" },
  { href: "/tools", label: "占い・診断いちらん", text: "恋愛タイプ、ソウルメイト、印刷できる恋みくじも" },
  { href: "/kotoba", label: "恋みくじの言葉", text: "すべての恋みくじの言葉を、運勢と状況で探す" },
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
