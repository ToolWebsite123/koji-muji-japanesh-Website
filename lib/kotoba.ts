// 恋みくじの言葉: one public page per fortune message (/kotoba/[id]) and a filterable index
// (/kotoba). Everything comes from data/fortunes.json; nothing new is written here.

import { FORTUNES, type Fortune } from "./fortunes";
import { KIKKYO_LABEL, KIKKYO_ORDER, type Kikkyo, isKikkyo } from "./kikkyo";
import { normalizeForCheck } from "./ng-words";
import { LOVE_STATUSES } from "./profile";
import { CONTENT_UPDATED } from "./content-dates";
import { absoluteUrl, organizationNode, organizationRef } from "./seo";

export const KOTOBA_PAGE_SIZE = 24;

// Real statuses only (not the "ひみつ" choice)
export const KOTOBA_STATUSES = LOVE_STATUSES.filter((s) => s.id !== "secret") as readonly { id: string; label: string }[];
const STATUS_LABEL = new Map(KOTOBA_STATUSES.map((s) => [s.id, s.label]));

export function isKotobaStatus(v: unknown): v is string {
  return typeof v === "string" && STATUS_LABEL.has(v);
}

export function getKotoba(id: string): Fortune | undefined {
  return FORTUNES.find((f) => f.id === id);
}

// The message on one line: 「目が合う回数は 偶然だけじゃない 今日は笑顔でいて」
export function kotobaLine(f: Fortune): string {
  return f.text.join(" ");
}

// Statuses this message was written for. Empty = for every love situation.
export function kotobaStatuses(f: Fortune): { id: string; label: string }[] {
  return (f.tags.status ?? []).filter(isKotobaStatus).map((id) => ({ id, label: STATUS_LABEL.get(id)! }));
}

export function kotobaTitle(f: Fortune): string {
  return `「${kotobaLine(f)}」｜${KIKKYO_LABEL[f.kikkyo]}の恋みくじの言葉`;
}

// Search snippet: the first sentence(s) of the 解説, at most ~110 characters
export function kotobaDescription(f: Fortune): string {
  const base = `${KIKKYO_LABEL[f.kikkyo]}の恋みくじ「${kotobaLine(f)}」。${(f.kaisetsu ?? []).join("")}`;
  return base.length > 110 ? `${base.slice(0, 109)}…` : base;
}

// Similar messages (page shows 5): shared love situations count most, then the same level, then a
// neighbor level. Ties keep the data order, so the result is the same on every request.
export function similarKotoba(f: Fortune, max = 3): Fortune[] {
  const mine = new Set(f.tags.status ?? []);
  const rank = KIKKYO_ORDER.indexOf(f.kikkyo);
  return FORTUNES.filter((o) => o.id !== f.id)
    .map((o, i) => {
      const shared = (o.tags.status ?? []).filter((s) => mine.has(s)).length;
      const dist = Math.abs(KIKKYO_ORDER.indexOf(o.kikkyo) - rank);
      return { o, i, score: shared * 3 + (dist === 0 ? 2 : dist === 1 ? 1 : 0) };
    })
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, max)
    .map((x) => x.o);
}

export type KotobaFilter = { kikkyo: Kikkyo | null; status: string | null; page: number; q: string };

// Reads ?kikkyo=…&status=…&page=… ; unknown values are ignored (never an error page)
export function parseKotobaFilter(params: Record<string, string | string[] | undefined>): KotobaFilter {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const k = one(params.kikkyo);
  const s = one(params.status);
  const p = Number.parseInt(one(params.page) ?? "1", 10);
  const q = (one(params.q) ?? "").trim().slice(0, 40);
  return { kikkyo: isKikkyo(k) ? k : null, status: isKotobaStatus(s) ? s : null, page: Number.isFinite(p) && p > 0 ? p : 1, q };
}

export function filterKotoba(filter: KotobaFilter): { items: Fortune[]; total: number; pages: number; page: number } {
  // A message without status tags is for every situation, so it matches every status filter
  // Keyword search like /words: katakana and hiragana both match, spaces ignored
  const needle = normalizeForCheck(filter.q ?? "");
  const matches = (f: Fortune) =>
    !needle ||
    normalizeForCheck(
      [kotobaLine(f), ...(f.kaisetsu ?? []), f.next_step ?? "", f.action_tip ?? "", KIKKYO_LABEL[f.kikkyo]].join(" "),
    ).includes(needle);
  const all = FORTUNES.filter(
    (f) =>
      matches(f) &&
      (!filter.kikkyo || f.kikkyo === filter.kikkyo) &&
      (!filter.status || !f.tags.status?.length || f.tags.status.includes(filter.status)),
  );
  const pages = Math.max(1, Math.ceil(all.length / KOTOBA_PAGE_SIZE));
  const page = Math.min(filter.page, pages);
  return { items: all.slice((page - 1) * KOTOBA_PAGE_SIZE, page * KOTOBA_PAGE_SIZE), total: all.length, pages, page };
}

export function kotobaHref(filter: Partial<KotobaFilter>): string {
  const q = new URLSearchParams();
  if (filter.kikkyo) q.set("kikkyo", filter.kikkyo);
  if (filter.status) q.set("status", filter.status);
  if (filter.q) q.set("q", filter.q);
  if (filter.page && filter.page > 1) q.set("page", String(filter.page));
  const s = q.toString();
  return s ? `/kotoba?${s}` : "/kotoba";
}

export function statusLabel(id: string): string | undefined {
  return STATUS_LABEL.get(id);
}

export const KOTOBA_IDS = FORTUNES.map((f) => f.id);

// Structured data for one message page (Group C): the breadcrumb shown on
// the page (ホーム > 恋みくじの言葉 > 吉凶 > the short message itself, not
// the full page title) plus a CreativeWork for the fortune message —
// name is the message, genre the fortune level, about the love
// situations it fits (or every situation when untagged). dateModified is
// the visible 最終更新日 (lib/content-dates.ts, the date these detail
// pages last changed); no datePublished, when each message was written
// is not recorded. Publisher/author reference the one Organization by
// @id; its definition appears exactly once in the same graph (Group B).
export function kotobaJsonLd(f: Fortune, imagePath: string) {
  const url = absoluteUrl(`/kotoba/${f.id}`);
  const statuses = kotobaStatuses(f);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "ホーム", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "恋みくじの言葉", item: absoluteUrl("/kotoba") },
          {
            "@type": "ListItem",
            position: 3,
            name: KIKKYO_LABEL[f.kikkyo],
            item: absoluteUrl(kotobaHref({ kikkyo: f.kikkyo })),
          },
          { "@type": "ListItem", position: 4, name: kotobaLine(f), item: url },
        ],
      },
      {
        "@type": "CreativeWork",
        "@id": `${url}#message`,
        name: kotobaLine(f),
        headline: kotobaTitle(f),
        description: kotobaDescription(f),
        genre: KIKKYO_LABEL[f.kikkyo],
        about:
          statuses.length > 0
            ? statuses.map((s) => ({ "@type": "Thing", name: s.label }))
            : [{ "@type": "Thing", name: "どんな恋の状況にも" }],
        inLanguage: "ja",
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        image: absoluteUrl(imagePath),
        dateModified: CONTENT_UPDATED.kotoba,
        author: organizationRef(),
        publisher: organizationRef(),
        isPartOf: { "@id": absoluteUrl("/#website") },
      },
      organizationNode(),
    ],
  };
}
