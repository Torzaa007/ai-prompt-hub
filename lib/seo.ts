// SEO helpers: absolute site URL + hreflang alternates for a path that exists in both languages.
import type { Metadata } from "next";
import { locales, type Locale } from "./i18n";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** Fallback share image (app/[locale]/opengraph-image.tsx). Pages that set openGraph must pass it explicitly,
 *  because a page's openGraph object replaces the layout's one as a whole. */
export const ogFallback = (locale: Locale) => [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630 }];

/** path is the part after the locale, e.g. "" (home), "/works", "/works/my-slug". */
export function alternates(locale: Locale, path: string): Metadata["alternates"] {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
      "x-default": `/th${path}`,
    },
  };
}
