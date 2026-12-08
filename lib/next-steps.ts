// "次の一歩" action cards structure (PRD Section 8 A2 & Section 12).
// Seeded with minimal starter entries; full 10–20 cards per group added in Phase 3 A2.

import data from "@/data/next-steps.json";
import type { StatusGroup } from "./fortunes";

export type NextStep = {
  id: string;
  status_group: StatusGroup | "general";
  text: string;
};

export const NEXT_STEPS = data as NextStep[];

