// Fortune data (PRD Section 10). Phase 1: bundled JSON; Phase 2: D1 table.

import data from "@/data/fortunes.json";
import type { Kikkyo } from "./kikkyo";

export { KIKKYO_LABEL, type Kikkyo } from "./kikkyo";

// Love status groups used by kaisetsu_by_status (A1) and next_steps (A2)
export const STATUS_GROUPS = ["kataomoi", "henshin-machi", "koukaichu", "fukuen"] as const;
export type StatusGroup = (typeof STATUS_GROUPS)[number];

export const STATUS_GROUP_LABEL: Record<StatusGroup, string> = {
  kataomoi: "片思い中",
  "henshin-machi": "返信待ち",
  koukaichu: "交際中",
  fukuen: "復縁・未練",
};

const STATUS_TO_GROUP: Record<string, StatusGroup> = {
  kataomoi: "kataomoi",
  kininaru: "kataomoi",
  "ryouomoi-kamo": "kataomoi",
  "kokuhaku-mayoi": "kataomoi",
  "kokuhaku-henji": "henshin-machi",
  "henshin-machi": "henshin-machi",
  "kidoku-through": "henshin-machi",
  "midoku-through": "henshin-machi",
  "tsukiai-hajime": "koukaichu",
  koukaichu: "koukaichu",
  kentaiki: "koukaichu",
  kenka: "koukaichu",
  enkyori: "koukaichu",
  shitsuren: "fukuen",
  fukuen: "fukuen",
  wasurerarenai: "fukuen",
};

export function getStatusGroup(status: string): StatusGroup | null {
  return STATUS_TO_GROUP[status] ?? null;
}

export type Fortune = {
  id: string;
  kikkyo: Kikkyo;
  text: string[]; // 1–3 lines
  kaisetsu?: string[]; // 2–4 lines explaining the meaning (A1)
  kaisetsu_by_status?: Partial<Record<StatusGroup, string>>; // optional status-group note (A1)
  action_tip: string; // 今日のラッキーアクション (small, today only)
  next_step: string; // 次の一歩 (a gentle step for the love situation)
  lucky_color: string;
  lucky_time: string;
  // A missing list means "for everyone"
  tags: {
    status?: string[];
    relation?: string[];
    gender?: string[];
    targetGender?: string[];
    lifeStage?: string[];
  };
  season_start?: string; // "MM-DD"
  season_end?: string; // "MM-DD"
  author: string;
  draft?: boolean; // true = waiting for native Japanese check
};

export const FORTUNES = data as Fortune[];

const byId = new Map(FORTUNES.map((f) => [f.id, f]));

export function getFortune(id: string): Fortune | undefined {
  return byId.get(id);
}
