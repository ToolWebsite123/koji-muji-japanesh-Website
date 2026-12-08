// POST /api/voice/like — 「わたしも欲しい」: one per device, tap again to undo (Step 3).

import { toggleLike } from "@/lib/ugc-server";

export function POST(request: Request): Promise<Response> {
  return toggleLike(request, "voice");
}
