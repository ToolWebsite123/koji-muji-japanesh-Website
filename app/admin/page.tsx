import type { Metadata } from "next";
import Link from "next/link";
import { isAdminConfigured, isAdminPage } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { CONTACT_KINDS } from "@/lib/contact";
import { categoryLabel, MODERATION_LABEL, type Moderation, stageLabel } from "@/lib/ugc";
import AdminActions from "./AdminActions";
import AdminLogin from "./AdminLogin";
import LogoutButton from "./LogoutButton";
import ContactActions from "./ContactActions";

// Owner only (Step 2). Not linked anywhere, never indexed.
export const metadata: Metadata = { title: "管理画面｜恋ことみくじ", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const VIEWS = [
  { id: "pending", label: "確認待ち", where: "moderation = 'pending'" },
  { id: "reported", label: "報告あり", where: "reports > 0" },
  { id: "hidden", label: "非表示", where: "hidden = 1" },
  { id: "approved", label: "公開中", where: "moderation = 'approved' AND hidden = 0" },
  { id: "rejected", label: "見送り", where: "moderation = 'rejected'" },
] as const;

type Row = {
  id: number;
  title?: string;
  body: string;
  nickname: string;
  category?: string;
  stage?: string;
  moderation: Moderation;
  reply: string;
  likes: number;
  reports: number;
  hidden: number;
  care?: number;
  created_at: number;
};

const CONTACT_VIEWS = [
  { id: "new", label: "未読", where: "status = 'new'" },
  { id: "read", label: "既読", where: "status = 'read'" },
  { id: "all", label: "すべて", where: "1 = 1" },
] as const;

type ContactRow = {
  id: number;
  kind: string;
  name: string;
  email: string;
  message: string;
  status: string;
  created_at: number;
};

const contactKindLabel = (id: string) => CONTACT_KINDS.find((k) => k.id === id)?.label ?? id;

type Props = { searchParams: Promise<{ kind?: string; view?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  // Owner's door: secret login (lib/admin-access.ts). Fail closed when
  // ADMIN_SECRET is not set yet, with a clear setup message.
  if (!(await isAdminPage())) return <AdminLogin configured={isAdminConfigured()} />;
  const sp = await searchParams;
  const kind = sp.kind === "post" ? "post" : sp.kind === "contact" ? "contact" : "voice";
  const view = VIEWS.find((v) => v.id === sp.view) ?? VIEWS[0];
  const contactView = CONTACT_VIEWS.find((v) => v.id === sp.view) ?? CONTACT_VIEWS[0];
  const table = kind === "voice" ? "voices" : "posts";

  const db = await getDb();
  const [{ results: rows }, { results: contacts }, counts] = await Promise.all([
    kind === "contact"
      ? Promise.resolve({ results: [] as Row[] })
      : db.prepare(`SELECT * FROM ${table} WHERE ${view.where} ORDER BY created_at DESC LIMIT 100`).all<Row>(),
    kind === "contact"
      ? db
          .prepare(`SELECT * FROM contacts WHERE ${contactView.where} ORDER BY created_at DESC LIMIT 100`)
          .all<ContactRow>()
      : Promise.resolve({ results: [] as ContactRow[] }),
    db
      .prepare(
        `SELECT
          (SELECT COUNT(*) FROM voices WHERE moderation = 'pending') AS vp,
          (SELECT COUNT(*) FROM posts WHERE moderation = 'pending') AS pp,
          (SELECT COUNT(*) FROM voices WHERE reports > 0) AS vr,
          (SELECT COUNT(*) FROM posts WHERE reports > 0) AS pr,
          (SELECT COUNT(*) FROM contacts WHERE status = 'new') AS cn`,
      )
      .first<{ vp: number; pp: number; vr: number; pr: number; cn: number }>(),
  ]);

  const tab = (active: boolean) =>
    `tap rounded-full border px-4 py-2 text-sm font-bold ${active ? "border-primary bg-primary text-white" : "border-line bg-surface"}`;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">管理画面</h1>
        <LogoutButton />
      </div>
      <p className="text-sm text-muted">あなた専用のページです。管理用の秘密鍵で守られています。</p>

      <nav aria-label="種類" className="flex flex-wrap gap-2">
        <Link href={`/admin?kind=voice&view=${view.id}`} className={tab(kind === "voice")} prefetch={false}>
          みんなの声（確認待ち {counts?.vp ?? 0}・報告 {counts?.vr ?? 0}）
        </Link>
        <Link href={`/admin?kind=post&view=${view.id}`} className={tab(kind === "post")} prefetch={false}>
          恋の声（確認待ち {counts?.pp ?? 0}・報告 {counts?.pr ?? 0}）
        </Link>
        <Link href="/admin?kind=contact&view=new" className={tab(kind === "contact")} prefetch={false}>
          お問い合わせ（未読 {counts?.cn ?? 0}）
        </Link>
      </nav>
      <nav aria-label="表示" className="flex flex-wrap gap-2">
        {(kind === "contact" ? CONTACT_VIEWS : VIEWS).map((v) => (
          <Link
            key={v.id}
            href={`/admin?kind=${kind}&view=${v.id}`}
            className={tab(v.id === (kind === "contact" ? contactView.id : view.id))}
            prefetch={false}
          >
            {v.label}
          </Link>
        ))}
      </nav>

      {kind === "contact" ? (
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
            <li key={r.id} className="flex flex-col gap-2 rounded-card border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-soft px-2 py-0.5 font-bold">#{r.id}</span>
                <span className="rounded-full bg-soft px-2 py-0.5">{MODERATION_LABEL[r.moderation]}</span>
                {r.category && <span className="rounded-full bg-soft px-2 py-0.5">{categoryLabel(r.category)}</span>}
                {r.stage && <span className="rounded-full bg-soft px-2 py-0.5">{stageLabel(r.stage)}</span>}
                {r.hidden === 1 && <span className="rounded-full bg-dark-card px-2 py-0.5 text-white">非表示</span>}
                {r.care === 1 && <span className="rounded-full bg-primary px-2 py-0.5 text-white">要配慮（公開不可）</span>}
                <span className="text-muted">
                  ♡{r.likes}・報告{r.reports}・{new Date(r.created_at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })}
                </span>
              </div>
              {r.title && <p className="font-bold">{r.title}</p>}
              <p className="whitespace-pre-wrap break-words text-sm">{r.body}</p>
              <p className="text-xs text-muted">ニックネーム：{r.nickname || "ひみつ"}</p>
              <AdminActions kind={kind} item={{ id: r.id, moderation: r.moderation, hidden: r.hidden === 1, stage: r.stage ?? null, reply: r.reply, reports: r.reports, care: r.care === 1 }} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
