import type { Metadata } from "next";
import { withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import SoulmateApp from "./SoulmateApp";

export async function generateMetadata(): Promise<Metadata> {
  return withSeo("/soulmate", {
    title: `ソウルメイト診断｜ふたりのニックネームと誕生日で｜${SITE_NAME}`,
    description: "ふたりのニックネームと誕生日（月・日）で、ソウルメイト度を楽しく診断。入力はこの端末の中だけに保存され、送信されません。無料・登録なし。",
  });
}

export default function SoulmatePage() {
  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">ソウルメイト診断</h1>
        <p className="text-sm text-muted">ふたりのニックネームと誕生日から、ソウルメイト度を楽しく診断します。</p>
        <p className="mx-auto rounded-full border border-line px-4 py-1 text-xs text-muted-2">遊びの診断です・結果は未来を決めるものではありません</p>
      </header>
      <SoulmateApp />
    </div>
  );
}
