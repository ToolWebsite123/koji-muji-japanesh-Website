import { ITEM_PATHS } from "@/lib/love-type-items";
import type { LoveType } from "@/lib/love-type";
import Kotori from "./Kotori";

// ことり for one love type: a circle in the type's color, ことり with its mood, and the type's item
export default function LoveTypeBird({ type, className = "h-40 w-40" }: { type: LoveType; className?: string }) {
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <div className="absolute inset-0 rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, ${type.color}55, ${type.color}22 70%)`, border: `2px solid ${type.color}88` }} />
      <Kotori mood={type.mood} carry="none" className="absolute left-[8%] top-[18%] h-auto w-[78%]" />
      <svg viewBox="0 0 40 40" className="absolute right-[2%] top-[2%] h-[38%] w-[38%] drop-shadow">
        {ITEM_PATHS[type.item].map((p) => (
          <path key={p.d} d={p.d} fill={p.fill} />
        ))}
      </svg>
    </div>
  );
}
