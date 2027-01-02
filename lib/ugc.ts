// Shared names and labels for みんなの声ボード (voices) and みんなの恋の声 (posts).

export type UgcKind = "voice" | "post" | "kotoba" | "ema";
export type Moderation = "pending" | "approved" | "rejected";

export const VOICE_CATEGORIES = [
  { id: "feature", label: "新機能がほしい" },
  { id: "design", label: "デザイン" },
  { id: "words", label: "恋みくじの言葉" },
  { id: "trouble", label: "困っていること" },
] as const;
export type VoiceCategory = (typeof VOICE_CATEGORIES)[number]["id"];

export const VOICE_STAGES = [
  { id: "open", label: "受付中" },
  { id: "considering", label: "検討中" },
  { id: "building", label: "開発中" },
  { id: "done", label: "完成" },
] as const;
export type VoiceStage = (typeof VOICE_STAGES)[number]["id"];

export const MODERATION_LABEL: Record<Moderation, string> = {
  pending: "確認待ち",
  approved: "公開中",
  rejected: "非公開（見送り）",
};

export const TITLE_MAX = 30;
export const BODY_MAX = 200;
export const POST_MIN = 10; // 恋の声: at least a short sentence
// Nickname limit is the site-wide 16 graphemes (lib/profile.ts, item 21)
export { NICKNAME_MAX } from "./profile";
export const REPLY_MAX = 120;
export const POSTS_PER_DAY = 3;
export const REPORTS_TO_HIDE = 3;

// Privacy policy: rejected (and never-public care) posts are deleted after 30 days;
// the link between a post and the anonymous device id is removed after 90 days.
export const UGC_REJECTED_KEEP_DAYS = 30;
export const UGC_DEVICE_KEEP_DAYS = 90;
const DAY_MS = 86_400_000;

// SQL for the occasional cleanup (run on ~2% of new posts, no scheduled job needed)
export function ugcCleanupSql(now: number): { sql: string; binds: number[] }[] {
  const rejected = now - UGC_REJECTED_KEEP_DAYS * DAY_MS;
  const device = now - UGC_DEVICE_KEEP_DAYS * DAY_MS;
  return [
    { sql: "DELETE FROM voices WHERE moderation = 'rejected' AND created_at < ?", binds: [rejected] },
    { sql: "DELETE FROM posts WHERE (moderation = 'rejected' OR care = 1) AND created_at < ?", binds: [rejected] },
    { sql: "UPDATE voices SET device_key = '' WHERE device_key <> '' AND created_at < ?", binds: [device] },
    { sql: "UPDATE posts SET device_key = '' WHERE device_key <> '' AND created_at < ?", binds: [device] },
    { sql: "DELETE FROM voice_likes WHERE voice_id NOT IN (SELECT id FROM voices)", binds: [] },
    { sql: "DELETE FROM post_likes WHERE post_id NOT IN (SELECT id FROM posts)", binds: [] },
    { sql: "DELETE FROM reports WHERE kind = 'voice' AND item_id NOT IN (SELECT id FROM voices)", binds: [] },
    { sql: "DELETE FROM reports WHERE kind = 'post' AND item_id NOT IN (SELECT id FROM posts)", binds: [] },
    // みんなの恋ことば (0013): rejected/care deleted after 30 days like posts;
    // never-reviewed pending after 90 days so the queue cannot hold data
    // forever; device link cleared after 90 days, ip_hash after 30 days.
    { sql: "DELETE FROM user_fortunes WHERE (moderation = 'rejected' OR care = 1) AND created_at < ?", binds: [rejected] },
    { sql: "DELETE FROM user_fortunes WHERE moderation = 'pending' AND created_at < ?", binds: [device] },
    { sql: "UPDATE user_fortunes SET device_key = '' WHERE device_key <> '' AND created_at < ?", binds: [device] },
    { sql: "UPDATE user_fortunes SET ip_hash = NULL WHERE ip_hash IS NOT NULL AND created_at < ?", binds: [rejected] },
    { sql: "DELETE FROM reports WHERE kind = 'kotoba' AND item_id NOT IN (SELECT id FROM user_fortunes)", binds: [] },
    // 恋の絵馬 (0014): same retention as the other posts — rejected/care
    // deleted after 30 days, never-reviewed pending after 90 days, the
    // device link cleared after 90 days (privacy policy §3).
    { sql: "DELETE FROM ema_wishes WHERE (moderation = 'rejected' OR care = 1) AND created_at < ?", binds: [rejected] },
    { sql: "DELETE FROM ema_wishes WHERE moderation = 'pending' AND created_at < ?", binds: [device] },
    { sql: "UPDATE ema_wishes SET device_key = '' WHERE device_key <> '' AND created_at < ?", binds: [device] },
    { sql: "DELETE FROM reports WHERE kind = 'ema' AND item_id NOT IN (SELECT id FROM ema_wishes)", binds: [] },
  ];
}

export function categoryLabel(id: string): string {
  return VOICE_CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function stageLabel(id: string): string {
  return VOICE_STAGES.find((s) => s.id === id)?.label ?? id;
}

export function isVoiceCategory(v: string): v is VoiceCategory {
  return VOICE_CATEGORIES.some((c) => c.id === v);
}

export function isVoiceStage(v: string): v is VoiceStage {
  return VOICE_STAGES.some((s) => s.id === v);
}

export const REPORT_REASONS = [
  { id: "personal", label: "個人情報が書かれている" },
  { id: "mean", label: "ひどい言葉・悪口" },
  { id: "spam", label: "宣伝・スパム" },
  { id: "other", label: "その他" },
] as const;
// みんなの恋ことば also takes a copyright report (copied lyrics/quotes);
// /post, /voice and /ema keep their original 4 reasons.
export const REPORT_REASONS_KOTOBA = [
  ...REPORT_REASONS,
  { id: "copyright", label: "著作権のある文章のコピー" },
] as const;
