import { KIKKYO_ACCENT, type Kikkyo } from "@/lib/kikkyo";

// Small original icon per fortune level (decoration: the level name is always written next to it)
const PATHS: Record<Kikkyo, string> = {
  // star with a heart center
  daidaikichi:
    "M12 1.5 L14.6 8.2 L21.8 8.6 L16.2 13.1 L18.1 20.1 L12 16.2 L5.9 20.1 L7.8 13.1 L2.2 8.6 L9.4 8.2 Z",
  // heart
  daikichi:
    "M12 20.5 C5.5 15.5 3 12.2 3 8.8 C3 6.2 5 4.2 7.5 4.2 C9.4 4.2 11 5.3 12 6.8 C13 5.3 14.6 4.2 16.5 4.2 C19 4.2 21 6.2 21 8.8 C21 12.2 18.5 15.5 12 20.5 Z",
  // five-petal flower
  chukichi:
    "M12 3 C13.8 3 14.8 5 14.2 7.2 C16.2 6 18.6 6.6 19.2 8.4 C19.8 10.2 18.2 11.8 16 12 C17.7 13.5 18 15.9 16.5 17 C15 18.1 13 17.1 12 15.2 C11 17.1 9 18.1 7.5 17 C6 15.9 6.3 13.5 8 12 C5.8 11.8 4.2 10.2 4.8 8.4 C5.4 6.6 7.8 6 9.8 7.2 C9.2 5 10.2 3 12 3 Z",
  // bud
  shokichi: "M12 4 C16 7 17 11 15.5 14 C14.5 16 13 17 12 17 C11 17 9.5 16 8.5 14 C7 11 8 7 12 4 Z M11.3 17 L11.3 21 L12.7 21 L12.7 17 Z",
  // leaf
  kichi: "M4 20 C4 11 10 4 20 4 C20 14 13 20 4 20 Z M5.5 18.5 L14 10",
  // crescent moon
  suekichi: "M15 3 C10.5 3.6 7 7.4 7 12 C7 16.6 10.5 20.4 15 21 C9.4 21.6 4 17.3 4 12 C4 6.7 9.4 2.4 15 3 Z",
  // feather
  daikyo: "M5 20 C6 12 11 5 20 4 C19.5 12 13.5 18 5 20 Z M5 20 L15 9",
};

export default function KikkyoIcon({ kikkyo, className }: { kikkyo: Kikkyo; className?: string }) {
  const line = kikkyo === "kichi" || kikkyo === "daikyo";
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        d={PATHS[kikkyo]}
        fill={KIKKYO_ACCENT[kikkyo]}
        stroke={line ? KIKKYO_ACCENT[kikkyo] : "none"}
        strokeWidth={line ? 1.2 : 0}
        strokeLinecap="round"
      />
    </svg>
  );
}
