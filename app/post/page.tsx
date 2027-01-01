import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import Kotori from "@/components/Kotori";
import LikeButton from "@/components/ugc/LikeButton";
import ReportButton from "@/components/ugc/ReportButton";
import { boardIndexable, getBoardPublicCounts } from "@/lib/board-indexing";
import { getDb } from "@/lib/db";
import { getPublicPostPage, parsePostPage, parsePostSort, POST_PAGE_SIZE, type PostSort } from "@/lib/post-list";
import JsonLd from "@/components/JsonLd";
import { webPageJsonLd, withSeo } from "@/lib/seo";
import { turnstileSiteKey } from "@/lib/turnstile";
import { getViewerKey } from "@/lib/viewer";
import PostForm from "./PostForm";
import UserFortuneForm from "./UserFortuneForm";

export async function generateMetadata(): Promise<Metadata> {
  // No public posts yet -> noindex,follow (an empty board is thin content);
  // as soon as one approved post exists the page becomes indexable again.
  // Shared with sitemap.xml (lib/board-indexing.ts): while noindex, the
  // page is also out of the sitemap; both flip on the first approved post.
  const { post: publicCount } = await getBoardPublicCounts();
  return withSeo("/post", {
    title: "みんなの恋の声｜恋ことみくじ",
    description: "名前を出さずに、恋のうれしかったこと・せつなかったことを書ける場所です。「わかる」で気持ちを分けあえます。",
    ...(boardIndexable(publicCount) ? {} : { robots: { index: false, follow: true } }),
  });
}
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ sort?: string; page?: string; tab?: string }> };

const postHref = (sort: PostSort, page: number) => {
  const q = new URLSearchParams();
  if (sort === "popular") q.set("sort", "popular");
  if (page > 1) q.set("page", String(page));
  const s = q.toString();
  return s ? `/post?${s}` : "/post";
};

export default async function PostPage({ searchParams }: Props) {
  const params = await searchParams;
  // Two distinct tabs: 恋の声 (the original posts, default) and
  // みんなの恋ことば (fortune messages, ?tab=fortune). Existing post
  // URLs and behaviour are unchanged.
  const tab = params.tab === "fortune" ? "fortune" : "post";
  const sort = parsePostSort(params.sort);
  const page = parsePostPage(params.page);
  const viewer = await getViewerKey((await headers()).get("cookie"));
  const db = await getDb();
  const order = sort === "popular" ? "likes DESC, created_at DESC, id DESC" : "created_at DESC, id DESC";
  // The public list is cached for 60 s (lib/post-list.ts): approved posts
  // only, nothing personal. Your own pending posts and your 「わかる」
  // marks are read fresh below and are never cached.
  const [{ posts, hasNext }, mine, myFortunes] = await Promise.all([
    getPublicPostPage(sort, page, async () => {
      const { results } = await db
        .prepare(
          `SELECT id, body, nickname, reply, likes, created_at FROM posts
           WHERE moderation = 'approved' AND hidden = 0 AND care = 0
           ORDER BY ${order} LIMIT ? OFFSET ?`,
        )
        .bind(POST_PAGE_SIZE + 1, (page - 1) * POST_PAGE_SIZE)
        .all<{ id: number; body: string; nickname: string; reply: string; likes: number; created_at: number }>();
      return results;
    }),
    viewer
      ? db
          .prepare(
            "SELECT id, body, moderation FROM posts WHERE device_key = ? AND care = 0 AND moderation != 'approved' AND created_at > ? ORDER BY created_at DESC LIMIT 5",
          )
          .bind(viewer, Date.now() - 30 * 86_400_000)
          .all<{ id: number; body: string; moderation: string }>()
      : Promise.resolve({ results: [] as { id: number; body: string; moderation: string }[] }),
    viewer && tab === "fortune"
      ? db
          .prepare(
            "SELECT id, body, moderation FROM user_fortunes WHERE device_key = ? AND care = 0 AND moderation != 'approved' AND created_at > ? ORDER BY created_at DESC LIMIT 5",
          )
          .bind(viewer, Date.now() - 30 * 86_400_000)
          .all<{ id: number; body: string; moderation: string }>()
      : Promise.resolve({ results: [] as { id: number; body: string; moderation: string }[] }),
  ]);
  // Which of this page's posts this device already marked 「わかる」
  const likedSet = new Set<number>();
  if (viewer && posts.length > 0) {
    const marks = posts.map(() => "?").join(",");
    const { results } = await db
      .prepare(`SELECT post_id FROM post_likes WHERE device_key = ? AND post_id IN (${marks})`)
      .bind(viewer, ...posts.map((p) => p.id))
      .all<{ post_id: number }>();
    for (const r of results) likedSet.add(r.post_id);
  }
  const chip = (active: boolean) =>
    `tap rounded-full border px-3 py-1.5 text-sm font-bold no-underline ${active ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink"}`;
  const pager =
    "tap flex items-center rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-bold text-primary-text no-underline hover:bg-soft";

  return (
    <>
      {/* The form loads Turnstile from Cloudflare after hydration; warming the
          connection up front saves that TLS handshake from the submit path */}
      <link rel="preconnect" href="https://challenges.cloudflare.com" />
      <JsonLd
        data={webPageJsonLd({
          path: "/post",
          name: "みんなの恋の声｜恋ことみくじ",
          description: "名前を出さずに、恋のうれしかったこと・せつなかったことを書ける場所です。「わかる」で気持ちを分けあえます。",
          breadcrumb: [
            { name: "恋ことみくじ", path: "/" },
            { name: "みんなの恋の声", path: "/post" },
          ],
        })}
      />
      <div className="mx-auto flex max-w-[640px] flex-col gap-8 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">{tab === "fortune" ? "みんなの恋ことばを投稿" : "みんなの恋の声"}</h1>
        <p className="-mt-1 font-display text-sm font-bold text-primary-text">{tab === "fortune" ? "あなたの言葉が、だれかの恋みくじに" : "恋のポストカード"}</p>
        <p className="text-sm text-muted">
          {tab === "fortune" ? (
            <>
              自分で考えた短い恋の言葉を送れます。運営者が確認して承認した言葉だけが、
              <Link href="/kotoba#minna-no-kotoba" className="font-bold text-primary-text underline underline-offset-4">
                みんなの恋ことば
              </Link>
              に公開されます。
            </>
          ) : (
            <>
              名前を出さずに、恋のうれしかったこと・せつなかったことを書ける場所です。
              <br />
              読んで「わかる」と思ったら、そっと押してあげてください。
            </>
          )}
        </p>
      </header>

      <nav aria-label="投稿の種類" className="flex justify-center gap-2">
        <Link href="/post" className={chip(tab === "post")} aria-current={tab === "post" ? "page" : undefined} prefetch={false}>
          恋の声を書く
        </Link>
        <Link href="/post?tab=fortune" className={chip(tab === "fortune")} aria-current={tab === "fortune" ? "page" : undefined} prefetch={false}>
          恋ことばを投稿
        </Link>
      </nav>

      {tab === "fortune" ? (
        <section aria-labelledby="fortune-form-heading" className="flex flex-col gap-3">
          <h2 id="fortune-form-heading" className="text-lg font-extrabold">
            恋ことばを書く
          </h2>
          {myFortunes.results.length > 0 && (
            <div className="rounded-card-sm bg-soft p-3 text-sm">
              <p className="font-bold">あなたが送った恋ことば</p>
              <ul className="mt-1 flex flex-col gap-1">
                {myFortunes.results.map((m) => (
                  <li key={m.id} className="flex justify-between gap-2">
                    <span className="min-w-0 truncate">{m.body.replace(/\n/g, " ")}</span>
                    <span className="shrink-0 text-xs text-muted">{m.moderation === "pending" ? "確認中" : "今回は掲載を見送りました"}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <UserFortuneForm siteKey={turnstileSiteKey()} />
          <p className="text-center text-sm">
            <Link href="/kotoba#minna-no-kotoba" className="font-bold text-primary-text underline underline-offset-4">
              承認されたみんなの恋ことばを見る
            </Link>
          </p>
        </section>
      ) : (
      <>
      <section aria-labelledby="post-form-heading" className="flex flex-col gap-3">
        <h2 id="post-form-heading" className="text-lg font-extrabold">
          恋の声を書く
        </h2>
        {mine.results.length > 0 && (
          <div className="rounded-card-sm bg-soft p-3 text-sm">
            <p className="font-bold">あなたが書いた声</p>
            <ul className="mt-1 flex flex-col gap-1">
              {mine.results.map((m) => (
                <li key={m.id} className="flex justify-between gap-2">
                  <span className="min-w-0 truncate">{m.body}</span>
                  <span className="shrink-0 text-xs text-muted">{m.moderation === "pending" ? "確認中" : "今回は掲載を見送りました"}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <PostForm siteKey={turnstileSiteKey()} />
      </section>

      <section aria-labelledby="post-list-heading" className="flex flex-col gap-3">
        <h2 id="post-list-heading" className="text-lg font-extrabold">
          みんなの声
        </h2>
        <nav aria-label="並びかえ" className="flex gap-2">
          <Link href={postHref("new", 1)} className={chip(sort === "new")} aria-current={sort === "new" ? "page" : undefined} prefetch={false}>
            新着順
          </Link>
          <Link
            href={postHref("popular", 1)}
            className={chip(sort === "popular")}
            aria-current={sort === "popular" ? "page" : undefined}
            prefetch={false}
          >
            「わかる」が多い順
          </Link>
        </nav>
        {posts.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-card border border-line bg-surface p-8 text-center">
            <Kotori mood="sleepy" carry="letter" className="h-16 w-20" />
            {page > 1 ? (
              <>
                <p className="text-sm text-muted">このページには、もう恋の声がありません。</p>
                <Link href={postHref(sort, 1)} className={pager} prefetch={false}>
                  最初のページへ
                </Link>
              </>
            ) : (
              <p className="text-sm text-muted">
                まだ公開された恋の声はありません。
                <br />
                ことりが最初のポストカードを待っています。書いてみませんか？
              </p>
            )}
          </div>
        ) : (
          <ul aria-label="恋の声一覧" className="flex flex-col gap-3">
            {posts.map((p) => (
              <li key={p.id} id={`post-${p.id}`} className="postcard relative flex scroll-mt-20 flex-col gap-2 rounded-card-sm border border-line p-4 shadow-sm">
                {/* Postcard: label and an empty stamp box; 「わかる」 puts a postmark on it */}
                <div aria-hidden="true" className="flex items-start justify-between">
                  <span className="font-display text-[11px] font-bold tracking-[0.3em] text-muted-2">POST CARD</span>
                  <span className="flex h-14 w-14 items-center justify-center rounded-sm border-2 border-dashed border-line">
                    <svg viewBox="0 0 24 24" className="h-5 w-5 opacity-40">
                      <path d="M12 21 C5 15.5 2 12 2 8.2 C2 5.3 4.3 3 7.1 3 C9.2 3 11 4.3 12 6 C13 4.3 14.8 3 16.9 3 C19.7 3 22 5.3 22 8.2 C22 12 19 15.5 12 21 Z" fill="#E98AA6" />
                    </svg>
                  </span>
                </div>
                <p className="whitespace-pre-wrap break-words text-[1.05rem] leading-[2.1rem]">{p.body}</p>
                <p className="text-xs text-muted">
                  {p.nickname || "ひみつ"}・{new Date(p.created_at).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" })}
                </p>
                {p.reply && (
                  <p className="rounded-card-sm bg-soft p-3 text-sm">
                    <span className="mr-1 font-bold">運営より</span>
                    {p.reply}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <LikeButton endpoint="/api/post/like" id={p.id} label="わかる" initialLiked={likedSet.has(p.id)} initialCount={p.likes} stamp />
                  <ReportButton kind="post" id={p.id} />
                </div>
              </li>
            ))}
          </ul>
        )}
        {(page > 1 || hasNext) && (
          <nav aria-label="ページ送り" className="flex items-center justify-between gap-2">
            {page > 1 ? (
              <Link href={postHref(sort, page - 1)} className={pager} rel="prev" prefetch={false}>
                ← 前のページ
              </Link>
            ) : (
              <span />
            )}
            <span className="text-sm text-muted" aria-current="page">
              {page}ページ目
            </span>
            {hasNext ? (
              <Link href={postHref(sort, page + 1)} className={pager} rel="next" prefetch={false}>
                次のページ →
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </section>
      </>
      )}
      </div>
    </>
  );
}
