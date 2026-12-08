import type { Metadata } from "next";
import { FORTUNES } from "@/lib/fortunes";
import { type CatalogItem, textHash } from "@/lib/progress";
import CollectionGrid from "./CollectionGrid";

// Personal page: not indexed (PRD Section 9)
export const metadata: Metadata = {
  title: "恋みくじ図鑑｜恋ことみくじ",
  description: "これまでにひいた恋みくじのコレクションです。",
  robots: { index: false, follow: true },
};

// Built once per deploy. Only ids, 吉凶 and a text fingerprint are sent:
// the words of fortunes you have not drawn yet stay a surprise.
const CATALOG: CatalogItem[] = FORTUNES.map((f) => ({
  id: f.id,
  k: f.kikkyo,
  seasonal: Boolean(f.season_start),
  h: textHash(f.text),
}));

export default function CollectionPage() {
  return (
    <div className="mx-auto flex max-w-[480px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">恋みくじ図鑑</h1>
        <p className="text-sm text-muted">ひいた言葉がここに集まります。まだ出会っていない言葉は、恋みくじをひくと出会えます。</p>
      </header>
      <CollectionGrid catalog={CATALOG} />
    </div>
  );
}
