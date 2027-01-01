import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isAdminPage } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { CONTACT_KINDS } from "@/lib/contact";
import { categoryLabel, MODERATION_LABEL, type Moderation, stageLabel } from "@/lib/ugc";
import { KIKKYO_LABEL, isKikkyo } from "@/lib/kikkyo";
import { parseUserFortuneSituations, userFortuneGenderSuitLabel, userFortuneSituationLabel } from "@/lib/user-fortune";
import AdminActions from "./AdminActions";
import LogoutButton from "./LogoutButton";
import ContactActions from "./ContactActions";
import AdminAnalyticsChart from "@/components/AdminAnalyticsChart";

// Owner only. Not linked anywhere, never indexed. Without a valid
// session this is a plain 404 (the login box lives at /admin/login) —
// including the tab title, so metadata checks the session too.
export async function generateMetadata(): Promise<Metadata> {
  const title = (await isAdminPage()) ? "管理画面｜恋ことみくじ" : "ページが見つかりません｜恋ことみくじ";
  return { title, robots: { index: false, follow: false } };
}
export const dynamic = "force-dynamic";

// Tabs map to the real tables: 恋の声 = posts (みんなの恋の声),
// みんなの声 = voices (みんなの声ボード), 通報 = reported items from
// both, お問い合わせ = contacts.
const TABS = [
  { id: "post", label: "恋の声" },
  { id: "voice", label: "みんなの声" },
  { id: "fortune", label: "みんなの恋ことば" },
  { id: "reported", label: "通報" },
  { id: "ema", label: "恋の絵馬" },
  { id: "contact", label: "お問い合わせ" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const VIEWS = [
  { id: "pending", label: "確認待ち", where: "moderation = 'pending'" },
  { id: "approved", label: "公開中", where: "moderation = 'approved' AND hidden = 0" },
  { id: "hidden", label: "非表示", where: "hidden = 1" },
  { id: "rejected", label: "見送り", where: "moderation = 'rejected'" },
] as const;

const CONTACT_VIEWS = [
  { id: "new", label: "未読", where: "status = 'new'" },
  { id: "read", label: "既読", where: "status = 'read'" },
  { id: "all", label: "すべて", where: "1 = 1" },
] as const;

// device_key is deliberately never selected: IPs and device keys are
// never shown in the admin.
type Row = {
  kind: "voice" | "post" | "kotoba" | "ema";
  id: number;
  title: string | null;
  body: string;
  nickname: string;
  category: string | null;
  stage: string | null;
  moderation: Moderation;
  reply: string;
  likes: number;
  reports: number;
  hidden: number;
  care: number;
  created_at: number;
  level: string | null;
  situations: string | null;
  gender_suit: string | null;
  guarantee_flag: number;
  in_pool: number;
};

const VOICE_COLUMNS =
  "'voice' AS kind, id, title, body, nickname, category, stage, moderation, reply, likes, reports, hidden, 0 AS care, created_at, NULL AS level, NULL AS situations, NULL AS gender_suit, 0 AS guarantee_flag, 0 AS in_pool";
const POST_COLUMNS =
  "'post' AS kind, id, NULL AS title, body, nickname, NULL AS category, NULL AS stage, moderation, reply, likes, reports, hidden, care, created_at, NULL AS level, NULL AS situations, NULL AS gender_suit, 0 AS guarantee_flag, 0 AS in_pool";
const FORTUNE_COLUMNS =
  "'kotoba' AS kind, id, NULL AS title, body, nickname, NULL AS category, NULL AS stage, moderation, '' AS reply, 0 AS likes, reports, hidden, care, created_at, level, situations, audience AS gender_suit, guarantee_flag, in_pool";

type ContactRow = {
  id: number;
  kind: string;
  name: string;
  email: string;
  message: string;
  status: string;
  created_at: number;
};

const EMA_COLUMNS =
  "'ema' AS kind, id, NULL AS title, body, nickname, NULL AS category, NULL AS stage, moderation, '' AS reply, 0 AS likes, reports, hidden, care, created_at, NULL AS level, NULL AS situations, NULL AS gender_suit, 0 AS guarantee_flag, 0 AS in_pool";
const contactKindLabel = (id: string) => CONTACT_KINDS.find((k) => k.id === id)?.label ?? id;
const kindLabel = (kind: Row["kind"]) => (kind === "post" ? "恋の声" : kind === "kotoba" ? "恋ことば" : kind === "ema" ? "絵馬" : "みんなの声");

type Props = { searchParams: Promise<{ tab?: string; kind?: string; view?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  if (!(await isAdminPage())) notFound();
  const sp = await searchParams;
  // Older links used ?kind=voice|post|contact&view=reported; keep them working.
  const tab: Tab =
    sp.tab === "post" || sp.tab === "voice" || sp.tab === "fortune" || sp.tab === "reported" || sp.tab === "contact" || sp.tab === "ema"
      ? sp.tab
      : sp.kind === "contact"
        ? "contact"
        : sp.view === "reported"
          ? "reported"
          : sp.kind === "voice"
            ? "voice"
            : "post";
  const view = VIEWS.find((v) => v.id === sp.view) ?? VIEWS[0];
  const contactView = CONTACT_VIEWS.find((v) => v.id === sp.view) ?? CONTACT_VIEWS[0];

  const db = await getDb();
  const rowsQuery =
    tab === "reported"
      ? db
          .prepare(
            `SELECT * FROM (
               SELECT ${VOICE_COLUMNS} FROM voices WHERE reports > 0
               UNION ALL
               SELECT ${POST_COLUMNS} FROM posts WHERE reports > 0
               UNION ALL
               SELECT ${FORTUNE_COLUMNS} FROM user_fortunes WHERE reports > 0
               UNION ALL
               SELECT ${EMA_COLUMNS} FROM ema_wishes WHERE reports > 0
             ) ORDER BY created_at DESC LIMIT 100`,
          )
          .all<Row>()
      : tab === "contact"
        ? Promise.resolve({ results: [] as Row[] })
        : db
            .prepare(
              `SELECT ${tab === "voice" ? VOICE_COLUMNS : tab === "fortune" ? FORTUNE_COLUMNS : tab === "ema" ? EMA_COLUMNS : POST_COLUMNS} FROM ${tab === "voice" ? "voices" : tab === "fortune" ? "user_fortunes" : tab === "ema" ? "ema_wishes" : "posts"} WHERE ${view.where} ORDER BY created_at DESC LIMIT 100`,
            )
            .all<Row>();
  const [{ results: rows }, { results: contacts }, counts] = await Promise.all([
    rowsQuery,
    tab === "contact"
      ? db
          .prepare(
            `SELECT id, kind, name, email, message, status, created_at FROM contacts WHERE ${contactView.where} ORDER BY created_at DESC LIMIT 100`,
          )
          .all<ContactRow>()
      : Promise.resolve({ results: [] as ContactRow[] }),
    db
      .prepare(
        `SELECT
          (SELECT COUNT(*) FROM posts WHERE moderation = 'pending') AS pp,
          (SELECT COUNT(*) FROM voices WHERE moderation = 'pending') AS vp,
          (SELECT COUNT(*) FROM user_fortunes WHERE moderation = 'pending') AS fp,
          (SELECT COUNT(*) FROM voices WHERE reports > 0) +
          (SELECT COUNT(*) FROM posts WHERE reports > 0) +
          (SELECT COUNT(*) FROM user_fortunes WHERE reports > 0) +
          (SELECT COUNT(*) FROM ema_wishes WHERE reports > 0) AS reported,
          (SELECT COUNT(*) FROM ema_wishes WHERE moderation = 'pending') AS ep,
          (SELECT COUNT(*) FROM contacts WHERE status = 'new') AS cn`,
      )
      .first<{ pp: number; vp: number; fp: number; reported: number; cn: number; ep: number }>(),
  ]);

  const { results: daily } = await db
    .prepare("SELECT date AS day, draws AS count FROM daily_stats ORDER BY date DESC LIMIT 30")
    .all<{ day: string; count: number }>()
    .catch(() => ({ results: [] as { day: string; count: number }[] }));
  const tabClass = (active: boolean) =>
    `tap rounded-full border px-4 py-2 text-sm font-bold ${active ? "border-primary bg-primary text-white" : "border-line bg-surface"}`;
  const tabCount = (id: Tab) =>
    id === "post"
      ? `確認待ち ${counts?.pp ?? 0}`
      : id === "voice"
        ? `確認待ち ${counts?.vp ?? 0}`
        : id === "fortune"
          ? `確認待ち ${counts?.fp ?? 0}`
        : id === "ema"
          ? `確認待ち ${counts?.ep ?? 0}`
        : id === "reported"
          ? `${counts?.reported ?? 0}件`
          : `未読 ${counts?.cn ?? 0}`;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">管理画面</h1>
        <LogoutButton />
      </div>
      <p className="text-sm text-muted">あなた専用のページです。</p>
      <AdminAnalyticsChart data={[...daily].reverse()} title="日別の恋みくじ件数（直近30日）" />

      <nav aria-label="種類" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.id} href={`/admin?tab=${t.id}`} className={tabClass(tab === t.id)} prefetch={false}>
            {t.label}（{tabCount(t.id)}）
          </Link>
        ))}
      </nav>
      {tab !== "reported" && (
        <nav aria-label="表示" className="flex flex-wrap gap-2">
          {(tab === "contact" ? CONTACT_VIEWS : VIEWS).map((v) => (
            <Link
              key={v.id}
              href={`/admin?tab=${tab}&view=${v.id}`}
              className={tabClass(v.id === (tab === "contact" ? contactView.id : view.id))}
              prefetch={false}
            >
              {v.label}
            </Link>
          ))}
        </nav>
      )}

      {tab === "contact" ? (
        contacts.length === 0 ? (
          <p className="rounded-card border border-line bg-surface p-6 text-center text-sm text-muted">
            ここには何もありません。
          </p>
        ) : (
          <ul aria-label="お問い合わせ一覧" className="flex flex-col gap-3">
            {contacts.map((c) => (
              <li key={c.id} className="flex flex-col gap-2 rounded-card border border-line bg-surface p-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-soft px-2 py-0.5 font-bold">#{c.id}</span>
                  <span className="rounded-full bg-soft px-2 py-0.5">{contactKindLabel(c.kind)}</span>
                  <span className={`rounded-full px-2 py-0.5 ${c.status === "read" ? "bg-soft" : "bg-primary font-bold text-white"}`}>
                    {c.status === "read" ? "既読" : "未読"}
                  </span>
                  <span className="text-muted">
                    {new Date(c.created_at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })}
                  </span>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm">{c.message}</p>
                <p className="text-xs text-muted">
                  お名前：{c.name || "（なし）"}
                  {c.email && (
                    <>
                      {" ・ "}
                      <a href={`mailto:${c.email}`} className="underline">
                        {c.email}
                      </a>
                    </>
                  )}
                </p>
                <ContactActions id={c.id} status={c.status} />
              </li>
            ))}
          </ul>
        )
      ) : rows.length === 0 ? (
        <p className="rounded-card border border-line bg-surface p-6 text-center text-sm text-muted">ここには何もありません。</p>
      ) : (
        <ul aria-label="投稿一覧" className="flex flex-col gap-3">
          {rows.map((r) => (
            <li key={`${r.kind}-${r.id}`} className="flex flex-col gap-2 rounded-card border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-soft px-2 py-0.5 font-bold">#{r.id}</span>
                {tab === "reported" && <span className="rounded-full bg-soft px-2 py-0.5">{kindLabel(r.kind)}</span>}
                <span className="rounded-full bg-soft px-2 py-0.5">{MODERATION_LABEL[r.moderation]}</span>
                {r.category && <span className="rounded-full bg-soft px-2 py-0.5">{categoryLabel(r.category)}</span>}
                {r.stage && <span className="rounded-full bg-soft px-2 py-0.5">{stageLabel(r.stage)}</span>}
                {r.hidden === 1 && <span className="rounded-full bg-dark-card px-2 py-0.5 text-white">非表示</span>}
                {r.care === 1 && <span className="rounded-full bg-primary px-2 py-0.5 text-white">要配慮（公開不可）</span>}
                {r.kind === "kotoba" && r.level && isKikkyo(r.level) && (
                  <span className="rounded-full bg-soft px-2 py-0.5">{KIKKYO_LABEL[r.level]}</span>
                )}
                {r.kind === "kotoba" && (
                  <span className="rounded-full bg-soft px-2 py-0.5">
                    {(parseUserFortuneSituations(r.situations ?? "[]") ?? []).map(userFortuneSituationLabel).join("・") || "どんな恋の状況にも"}
                    {" / "}
                    {userFortuneGenderSuitLabel(r.gender_suit ?? "everyone")}
                  </span>
                )}
                {r.guarantee_flag === 1 && <span className="rounded-full bg-primary px-2 py-0.5 text-white">約束っぽい言葉・要確認</span>}
                <span className="text-muted">
                  ♡{r.likes}・報告{r.reports}・{new Date(r.created_at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })}
                </span>
              </div>
              {r.title && <p className="font-bold">{r.title}</p>}
              <p className="whitespace-pre-wrap break-words text-sm">{r.body}</p>
              <p className="text-xs text-muted">ニックネーム：{r.nickname || "ひみつ"}</p>
              <AdminActions
                kind={r.kind}
                item={{
                  id: r.id,
                  moderation: r.moderation,
                  hidden: r.hidden === 1,
                  stage: r.stage,
                  reply: r.reply,
                  reports: r.reports,
                  care: r.care === 1,
                  inPool: r.in_pool === 1,
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
