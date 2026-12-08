// POST /api/post/like — 「わかる」: one per device, tap again to undo (Step 4).

import { toggleLike } from "@/lib/ugc-server";

export function POST(request: Request): Promise<Response> {
  return toggleLike(request, "post");
}
