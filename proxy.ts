// Proxy (Next 16 name for middleware): any path without /th or /en gets a locale prefix.
// Choice order: saved cookie (set when the visitor clicks TH/EN) → th. The browser language is ignored
// (user decision: Thai is always the default).
import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["th", "en"];
const DEFAULT = "th";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;

  const saved = request.cookies.get("NEXT_LOCALE")?.value;
  const locale = saved && LOCALES.includes(saved) ? saved : DEFAULT;
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API routes, Next internals and any file with an extension (images, sitemap.xml, robots.txt…)
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
