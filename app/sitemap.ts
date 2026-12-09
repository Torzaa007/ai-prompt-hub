// sitemap.xml: every page and every work in both languages, with hreflang alternates.
import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import { getWorks } from "@/lib/sheets";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const works = await getWorks();
  const paths = ["", "/works", "/about", ...works.map((w) => `/works/${w.slug}`)];
  const dates = new Map(works.map((w) => [`/works/${w.slug}`, w.date]));

  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      lastModified: dates.get(path) || undefined,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${SITE_URL}/${l}${path}`])) },
    })),
  );
}
