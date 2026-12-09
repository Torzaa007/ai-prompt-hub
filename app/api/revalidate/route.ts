// Instant update: open /api/revalidate?secret=YOUR_SECRET after editing the sheet (bookmark it).
// Clears the cached works + profile so the next visit fetches the sheet again.
import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.nextUrl.searchParams.get("secret") !== secret) {
    return Response.json({ ok: false, error: "invalid secret" }, { status: 401 });
  }
  // expire: 0 → the next request waits for fresh data instead of seeing the old copy
  revalidateTag("works", { expire: 0 });
  revalidateTag("profile", { expire: 0 });
  return Response.json({ ok: true, revalidated: ["works", "profile"] });
}
