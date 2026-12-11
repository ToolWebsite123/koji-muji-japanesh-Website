import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import LikeButton from "@/components/ugc/LikeButton";
import WaxSeal from "@/components/WaxSeal";
import ReportButton from "@/components/ugc/ReportButton";
import { getDb } from "@/lib/db";
import { turnstileSiteKey } from "@/lib/turnstile";
import { categoryLabel, isVoiceCategory, stageLabel, VOICE_CATEGORIES } from "@/lib/ugc";
import { getViewerKey } from "@/lib/viewer";
import VoiceForm from "./VoiceForm";

export const metadata: Metadata = {
  title: "みんなの声ボード｜恋ことみくじ",
  description: "「こんな機能がほしい」「ここが使いにくい」など、恋ことみくじへの声を送れる場所です。みんなの声から新しい機能が生まれます。",
};
export const dynamic = "force-dynamic";

type Voice = {
  id: number;
  category: string;
  title: string;
  body: string;
  nickname: string;
  stage: string;
  reply: string;
  likes: number;
  created_at: number;
};

const STAGE_STYLE: Record<string, string> = {
  open: "bg-soft text-ink",
  considering: "bg-soft text-primary-text",
  building: "bg-dark-card text-white",
  done: "bg-gold text-on-gold",
};

type Props = { searchParams: Promise<{ sort?: string; cat?: string }> };

export default async function VoicePage({ searchParams }: Props) {
  const sp = await searchParams;
  const sort = sp.sort === "new" ? "new" : "popular";
  const cat = sp.cat && isVoiceCategory(sp.cat) ? sp.cat : null;
  const viewer = await getViewerKey((await headers()).get("cookie"));

  const db = await getDb();
  const order = sort === "new" ? "created_at DESC" : "likes DESC, created_at DESC";
  const where = `moderation = 'approved' AND hidden = 0${cat ? " AND category = ?" : ""}`;
  const listStmt = db.prepare(`SELECT * FROM voices WHERE ${where} ORDER BY ${order} LIMIT 100`);
  const [{ results: voices }, { results: born }, liked, mine] = await Promise.all([
    (cat ? listStmt.bind(cat) : listStmt).all<Voice>(),
    db
      .prepare("SELECT * FROM voices WHERE moderation = 'approved' AND hidden = 0 AND stage = 'done' ORDER BY reviewed_at DESC LIMIT 6")
      .all<Voice>(),
    viewer
      ? db.prepare("SELECT voice_id FROM voice_likes WHERE device_key = ?").bind(viewer).all<{ voice_id: number }>()
      : Promise.resolve({ results: [] as { voice_id: number }[] }),
    viewer
      ? db
          .prepare("SELECT id, title, moderation FROM voices WHERE device_key = ? AND moderation != 'approved' AND created_at > ? ORDER BY created_at DESC LIMIT 5")
          .bind(viewer, Date.now() - 30 * 86_400_000)
          .all<{ id: number; title: string; moderation: string }>()
      : Promise.resolve({ results: [] as { id: number; title: string; moderation: string }[] }),
  ]);
  const likedSet = new Set(liked.results.map((r) => r.voice_id));

  const chip = (active: boolean) =>
    `tap rounded-full border px-3 py-1.5 text-sm font-bold no-underline ${active ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink"}`;
  const href = (s: string, c: string | null) => `/voice?sort=${s}${c ? `&cat=${c}` : ""}`;

  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-8 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">みんなの声ボード</h1>
        <p className="text-sm text-muted">
          「こんな機能がほしい」「ここが使いにくい」など、恋ことみくじへの声を聞かせてください。
          <br />
          みんなの「わたしも欲しい」が多い声から、順番に形にしていきます。
        </p>
      </header>

      <section aria-labelledby="born-heading" className="flex flex-col gap-3">
        <h2 id="born-heading" className="text-lg font-extrabold">
          みんなの声で生まれた機能
        </h2>
        {born.length === 0 ? (
          <p className="rounded-card border border-dashed border-line p-4 text-center text-sm text-muted">
            まだありません。最初のひとつは、あなたの声から生まれるかもしれません。
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {born.map((v) => (
              <li key={v.id} className="flex flex-col gap-1 rounded-card border border-gold bg-surface p-4">
                <span className={`self-start rounded-full px-2 py-0.5 text-xs font-bold ${STAGE_STYLE.done}`}>完成</span>
                <p className="font-bold">{v.title}</p>
                {v.reply && <p className="text-sm text-muted">{v.reply}</p>}
                <p className="text-xs text-muted">♥ {v.likes}人の声から</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="form-heading" className="flex flex-col gap-3">
        <h2 id="form-heading" className="text-lg font-extrabold">
          声を送る
        </h2>
        {mine.results.length > 0 && (
          <div className="rounded-card-sm bg-soft p-3 text-sm">
            <p className="font-bold">あなたが送った声</p>
            <ul className="mt-1 flex flex-col gap-1">
              {mine.results.map((m) => (
                <li key={m.id} className="flex justify-between gap-2">
                  <span className="min-w-0 break-words">{m.title}</span>
                  <span className="shrink-0 text-xs text-muted">{m.moderation === "pending" ? "確認中" : "今回は掲載を見送りました"}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <VoiceForm siteKey={turnstileSiteKey()} />
      </section>

      <section aria-labelledby="list-heading" className="flex flex-col gap-3">
        <h2 id="list-heading" className="text-lg font-extrabold">
          みんなの声
        </h2>
        <nav aria-label="並びかえ" className="flex gap-2">
          <Link href={href("popular", cat)} className={chip(sort === "popular")} aria-current={sort === "popular" ? "page" : undefined} prefetch={false}>
            人気順
          </Link>
          <Link href={href("new", cat)} className={chip(sort === "new")} aria-current={sort === "new" ? "page" : undefined} prefetch={false}>
            新着順
          </Link>
        </nav>
        <nav aria-label="カテゴリ" className="flex flex-wrap gap-2">
          <Link href={href(sort, null)} className={chip(!cat)} aria-current={!cat ? "page" : undefined} prefetch={false}>
            すべて
          </Link>
          {VOICE_CATEGORIES.map((c) => (
            <Link key={c.id} href={href(sort, c.id)} className={chip(cat === c.id)} aria-current={cat === c.id ? "page" : undefined} prefetch={false}>
              {c.label}
            </Link>
          ))}
        </nav>

        {voices.length === 0 ? (
          <p className="rounded-card border border-line bg-surface p-6 text-center text-sm text-muted">
            {cat ? "このカテゴリの声はまだありません。" : "まだ公開された声はありません。最初の声を送ってみませんか？"}
          </p>
        ) : (
          <ul aria-label="みんなの声一覧" className="flex flex-col gap-3">
            {voices.map((v) => (
              <li
                key={v.id}
                id={`voice-${v.id}`}
                className="letter-paper relative flex scroll-mt-20 flex-col gap-2 rounded-card-sm border border-line p-4 pr-14 shadow-sm"
                style={{ borderTop: "4px solid #D6305A" }}
              >
                <WaxSeal className="absolute right-3 top-3 h-9 w-9 -rotate-12" />
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className={`rounded-full px-2 py-0.5 font-bold ${STAGE_STYLE[v.stage] ?? STAGE_STYLE.open}`}>{stageLabel(v.stage)}</span>
                  <span className="rounded-full border border-line px-2 py-0.5">{categoryLabel(v.category)}</span>
                </div>
                <h3 className="font-bold break-words">{v.title}</h3>
                <p className="text-sm whitespace-pre-wrap break-words">{v.body}</p>
                <p className="text-xs text-muted">
                  {v.nickname || "ひみつ"}・{new Date(v.created_at).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" })}
                </p>
                {v.reply && (
                  <p className="rounded-card-sm bg-soft p-3 text-sm">
                    <span className="mr-1 font-bold">運営より</span>
                    {v.reply}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <LikeButton endpoint="/api/voice/like" id={v.id} label="わたしも欲しい" initialLiked={likedSet.has(v.id)} initialCount={v.likes} />
                  <ReportButton kind="voice" id={v.id} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
