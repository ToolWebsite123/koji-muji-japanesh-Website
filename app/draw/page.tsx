import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { DRAW_COOKIE, getTodaySlug } from "@/lib/results";
import { getViewerKey } from "@/lib/viewer";
import DrawForm from "./DrawForm";
import GuideVideo from "@/components/GuideVideo";

export const dynamic = "force-dynamic";

// PRD Section 9: the draw form is not indexed by Google
export const metadata: Metadata = {
  title: "恋みくじをひく前に｜恋ことみくじ",
  description: "いまの恋の状況をえらんで、あなたに合った恋みくじをひきましょう。",
  robots: { index: false, follow: true },
};

export default async function DrawPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  // One draw per day (PRD F4): already drew today → show today's result instead
  const cookieStore = await cookies();
  const viewerKey = await getViewerKey((await headers()).get("cookie"));
  const todaySlug = await getTodaySlug(cookieStore.get(DRAW_COOKIE)?.value, viewerKey);
  if (todaySlug) redirect(`/result/${todaySlug}`);

  const { status } = await searchParams;
  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">ひく前に、少しだけ教えてね</h1>
        <p className="text-sm text-muted">
          答えたくない項目は「ひみつ」のままで大丈夫。
          <br />
          えらぶほど、あなたに合った言葉が届きます。
        </p>
      </header>
      <DrawForm initialStatus={status} />
      <GuideVideo slug="home-draw" />
    </div>
  );
}
