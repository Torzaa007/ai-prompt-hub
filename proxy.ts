// Proxy (Next 16 name for middleware): any path without /th or /en gets a locale prefix.
// Choice order: saved cookie (set by the TH/EN switch) → browser's first language (th/en) → th.
import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["th", "en"];
const DEFAULT = "th";

function fromAcceptLanguage(header: string | null): string {
  // Brief: use the browser language; if it is neither Thai nor English → /th
  const first = header?.split(",")[0]?.trim().slice(0, 2).toLowerCase();
  return first && LOCALES.includes(first) ? first : DEFAULT;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;

  const saved = request.cookies.get("NEXT_LOCALE")?.value;
  const locale = saved && LOCALES.includes(saved) ? saved : fromAcceptLanguage(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API routes, Next internals and any file with an extension (images, sitemap.xml, robots.txt…)
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
