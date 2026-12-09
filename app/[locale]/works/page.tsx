// Works: server sends all works once; WorksExplorer (client) searches/filters them.
// The Suspense fallback is a plain server-rendered grid of the first page of works (no JS needed to see them).
import type { Metadata } from "next";
import { Suspense } from "react";
import { toCard, type CardLabels } from "@/components/WorkCard";
import { WorkRow } from "@/components/WorkRow";
import { WorksExplorer } from "@/components/WorksExplorer";
import { getDictionary } from "@/lib/dictionaries";
import { defaultLocale, fill, isLocale, type Locale } from "@/lib/i18n";
import { alternates, ogFallback } from "@/lib/seo";
import { getWorks } from "@/lib/sheets";

async function resolveLocale(params: PageProps<"/[locale]/works">["params"]): Promise<Locale> {
  const raw = (await params).locale;
  return isLocale(raw) ? raw : defaultLocale;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/works">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  return {
    title: dict.works.title,
    description: dict.works.intro,
    alternates: alternates(locale, "/works"),
    openGraph: { title: dict.works.title, description: dict.works.intro, images: ogFallback(locale) },
  };
}

export default async function WorksPage({ params }: PageProps<"/[locale]/works">) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  const works = (await getWorks()).map(toCard);
  const cardLabels: CardLabels = { copyPrompt: dict.card.copyPrompt, copied: dict.card.copied, source: dict.card.source, types: dict.types };

  return (
    <div className="container-x pb-24">
      <section className="stagger py-16 md:py-20">
        <p className="text-label text-muted">{fill(dict.works.kicker, { count: works.length })}</p>
        <h1 className="text-h1 mt-4">{dict.works.title}</h1>
        <p className="mt-4 max-w-[640px] text-body text-muted">{dict.works.intro}</p>
      </section>

      <Suspense
        fallback={
          <ul className="border-t border-text">
            {/* Same first page as the explorer (20 rows); every work is still linked from the sitemap */}
            {works.slice(0, 20).map((w) => (
              <WorkRow key={w.slug} work={w} locale={locale} labels={cardLabels} />
            ))}
          </ul>
        }
      >
        <WorksExplorer works={works} locale={locale} labels={dict.works} cardLabels={cardLabels} />
      </Suspense>
    </div>
  );
}
