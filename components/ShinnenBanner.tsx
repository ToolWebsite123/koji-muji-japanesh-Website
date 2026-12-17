import { shinnenBannerYear } from "@/lib/shinnen";
import Kotori from "./Kotori";

// Home banner for 新年恋みくじ, shown only Dec 15 – Jan 31 (JST). A plain link: no prefetch needed.
export default function ShinnenBanner({ nowMs }: { nowMs?: number }) {
  const year = shinnenBannerYear(nowMs);
  if (year === null) return null;
  return (
    <a href="/shinnen" className="shinnen-card tap flex items-center gap-4 rounded-card-lg px-5 py-4 transition-transform hover:-translate-y-0.5">
      <Kotori mood="happy" carry="gold-letter" className="h-14 w-16 shrink-0" />
      <span className="flex flex-col text-left">
        <span className="font-display text-lg font-extrabold text-[#f3d58e]">{year}年 新年恋みくじ</span>
        <span className="text-sm text-balance">一年に一度の特別な恋みくじ。<span className="whitespace-nowrap">12か月の恋ごよみつき</span></span>
      </span>
    </a>
  );
}
