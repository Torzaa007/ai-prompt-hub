// Home: Hero (+ stats) · Latest 6. (Featured section and contact band removed at the user's request.)
import Link from "next/link";
import { SectionHeader } from "@/components/SectionHeader";
import { toCard, WorkCard, type CardLabels } from "@/components/WorkCard";
import { getDictionary } from "@/lib/dictionaries";
import { defaultLocale, isLocale, pick, type Locale } from "@/lib/i18n";
import { getProfile, getWorks } from "@/lib/sheets";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const raw = (await params).locale;
  const locale: Locale = isLocale(raw) ? raw : defaultLocale;
  const dict = getDictionary(locale);
  const [works, profile] = await Promise.all([getWorks(), getProfile()]);

  const latest = works.slice(0, 6);
  const toolCount = new Set(works.map((w) => w.tool.toLowerCase()).filter(Boolean)).size;
  const updated = works[0]?.date
    ? new Intl.DateTimeFormat(locale === "th" ? "th-TH" : "en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${works[0].date}T00:00:00Z`))
    : "—";
  const cardLabels: CardLabels = { copyPrompt: dict.card.copyPrompt, copied: dict.card.copied, source: dict.card.source, types: dict.types };
  // The Tools row only appears once the sheet has tool names
  const stats = [
    [dict.home.statWorks, String(works.length)],
    ...(toolCount > 0 ? [[dict.home.statTools, String(toolCount)]] : []),
    [dict.home.statUpdated, updated],
  ];
  let section = 0;
  const num = () => String(++section).padStart(2, "0");

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-12 lg:items-end">
        <div className="stagger lg:col-span-8">
          <p className="text-label text-muted">{pick(profile.name, locale) || dict.meta.siteName}</p>
          <h1 className="text-display mt-6 max-w-[760px] text-balance">{pick(profile.headline, locale)}</h1>
          <p className="mt-6 max-w-[600px] text-body text-muted">{pick(profile.intro, locale)}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href={`/${locale}/works`} className="btn btn-primary">
              {dict.home.viewAll}
            </Link>
            <Link href={`/${locale}/about`} className="btn btn-secondary">
              {dict.home.aboutMe}
            </Link>
          </div>
        </div>
        <dl className="stagger lg:col-span-3 lg:col-start-10">
          {stats.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between border-t border-border py-4 last:border-b">
              <dt className="text-label text-muted">{label}</dt>
              <dd className="text-h3">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------- Latest ---------- */}
      {latest.length > 0 && (
        <section className="container-x pb-24" aria-labelledby="latest-title">
          <SectionHeader id="latest-title" index={num()} label={dict.home.latestLabel} title={dict.home.latestTitle} action={{ href: `/${locale}/works`, label: dict.home.seeAll }} />
          <ul className="mt-8 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {latest.map((w) => (
              <li key={w.slug} className="reveal">
                <WorkCard work={toCard(w)} locale={locale} labels={cardLabels} />
              </li>
            ))}
          </ul>
        </section>
      )}

    </>
  );
}
