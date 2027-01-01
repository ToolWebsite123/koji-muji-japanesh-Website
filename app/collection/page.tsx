import type { Metadata } from "next";
import { FORTUNES } from "@/lib/fortunes";
import seasonData from "@/data/season-fortunes.json";
import type { SeasonMessage } from "@/lib/season";
import { type CatalogItem, textHash } from "@/lib/progress";
import Kotori from "@/components/Kotori";
import CollectionGrid from "./CollectionGrid";
import GuideSteps from "@/components/GuideSteps";

// Personal page: stays dynamic and uncached (private, no-store), never
// prerendered or edge-cached like the public pages.
export const dynamic = "force-dynamic";

// Personal page: not indexed (PRD Section 9)
export const metadata: Metadata = {
  title: "恋みくじ図鑑｜恋ことみくじ",
  description: "これまでにひいた恋みくじのコレクションです。",
  robots: { index: false, follow: true },
};

// Built once per deploy. Only ids, 吉凶 and a text fingerprint are sent:
// the words of fortunes you have not drawn yet stay a surprise.
const CATALOG: CatalogItem[] = [
  ...FORTUNES.map((f) => ({
    id: f.id,
    k: f.kikkyo,
    seasonal: Boolean(f.season_start),
    h: textHash(f.text),
  })),
  // Hook B: the 50 seasonal messages are part of the 図鑑 too. Their ids
  // (xmas01, sakura01, ...) never collide with the 427 daily fortunes.
  ...(seasonData as SeasonMessage[]).map((m) => ({
    id: m.id,
    k: m.kikkyo,
    seasonal: true,
    h: textHash(m.text),
  })),
];

export default function CollectionPage() {
  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <LetterBox />
        <h1 className="text-2xl font-extrabold">恋みくじ図鑑</h1>
        <p className="-mt-1 font-display text-sm font-bold text-primary-text">ことりのレターボックス</p>
        <p className="text-sm text-muted">
          届いた恋文がここにしまわれます。封をしたままの手紙は、まだ出会っていない言葉。恋みくじをひくと届きます。
        </p>
      </header>
      <CollectionGrid catalog={CATALOG} />
      <GuideSteps slug="collection-history" />
    </div>
  );
}

// A little letter box with ことり on the roof (decoration)
function LetterBox() {
  return (
    <div aria-hidden="true" className="relative h-28 w-32">
      <svg viewBox="0 0 128 112" className="absolute inset-0 h-full w-full">
        <rect x="58" y="70" width="12" height="40" rx="2" fill="#C99545" />
        <path d="M20 44 Q20 26 40 26 L88 26 Q108 26 108 44 L108 78 L20 78 Z" fill="#D6305A" />
        <path d="M20 44 Q20 26 40 26 L88 26 Q108 26 108 44 Z" fill="#E98AA6" opacity="0.55" />
        <rect x="38" y="50" width="52" height="7" rx="3.5" fill="#2B1630" opacity="0.75" />
        <rect x="56" y="62" width="16" height="10" rx="2" fill="#FFFDF8" />
        <path d="M110 40 L110 22 L124 26 L110 30" fill="#E2B86B" />
      </svg>
      <Kotori mood="happy" className="absolute -top-3 left-9 h-auto w-14" />
    </div>
  );
}
