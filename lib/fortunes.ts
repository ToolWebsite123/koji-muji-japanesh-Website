// Fortune data (PRD Section 10). Phase 1: bundled JSON; Phase 2: D1 table.

import data from "@/data/fortunes.json";
import type { Kikkyo } from "./kikkyo";

export { KIKKYO_LABEL, type Kikkyo } from "./kikkyo";

export type Fortune = {
  id: string;
  kikkyo: Kikkyo;
  text: string[]; // 1–3 lines
  action_tip: string;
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
