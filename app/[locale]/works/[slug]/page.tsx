// Work detail: title, media, long body, prompt boxes, notes, gallery, meta table, prev/next, related, JSON-LD.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { coverSrc } from "@/components/Cover";
import { CopyButton } from "@/components/CopyButton";
import { PromptBlock } from "@/components/PromptBlock";
import { SectionHeader } from "@/components/SectionHeader";
import { VideoEmbed } from "@/components/VideoEmbed";
import { toCard, WorkCard, type CardLabels } from "@/components/WorkCard";
import { getDictionary } from "@/lib/dictionaries";
import { defaultLocale, fill, formatDate, isLocale, pick, type Locale } from "@/lib/i18n";
import { isOptimizable, ratioOf } from "@/lib/images";
import { Markdown } from "@/lib/markdown";
import { alternates, ogFallback, SITE_URL } from "@/lib/seo";
import { getProfile, getWork, getWorks, relatedWorks } from "@/lib/sheets";
import { parseVideo } from "@/lib/video";

// Unknown slugs wait for the full render so notFound() can send a real 404 status.
export const ensureStatic = "navigation";
// Reading params before rendering is intentional (real 404 status); pages are prerendered, so navigation stays fast.
export const instant = false;

type Params = PageProps<"/[locale]/works/[slug]">["params"];

async function resolve(params: Params): Promise<{ locale: Locale; slug: string }> {
  const { locale, slug } = await params;
  return { locale: isLocale(locale) ? locale : defaultLocale, slug };
}

// Prerender every work at build time; works added later are rendered on first visit and then cached.
export async function generateStaticParams() {
  const works = await getWorks();
  return works.length ? works.map((w) => ({ slug: w.slug })) : [{ slug: "example" }];
}

export async function generateMetadata({ params }: PageProps<"/[locale]/works/[slug]">): Promise<Metadata> {
  const { locale, slug } = await resolve(params);
  const work = await getWork(slug);
  if (!work) return { title: "404" };
  const title = pick(work.title, locale);
  const description = pick(work.summary, locale);
  const image = coverSrc(work);
  return {
    title,
    description,
    alternates: alternates(locale, `/works/${slug}`),
    openGraph: { type: "article", title, description, images: image ? [{ url: image }] : ogFallback(locale) },
  };
}

export default async function WorkPage({ params }: PageProps<"/[locale]/works/[slug]">) {
  const { locale, slug } = await resolve(params);
  const [works, profile] = await Promise.all([getWorks(), getProfile()]);
  const index = works.findIndex((w) => w.slug === slug);
  if (index === -1) notFound();

  const work = works[index];
  const dict = getDictionary(locale);
  const d = dict.detail;
  const title = pick(work.title, locale);
  const body = pick(work.body, locale);
  const note = pick(work.note, locale);
  const role = pick(work.role, locale);
  const video = parseVideo(work.videoUrl);
  const cover = coverSrc(work);
  const prev = works[index - 1]; // newer
  const next = works[index + 1]; // older
  const related = relatedWorks(work, works);
  const cardLabels: CardLabels = { copyPrompt: dict.card.copyPrompt, copied: dict.card.copied, source: dict.card.source, types: dict.types };
  const vertical = video?.vertical || (work.aspect ? ratioOf(work.aspect) < 1 : false);

  const meta: [string, string, boolean?][] = [
    [d.tool, work.tool],
    [d.version, work.toolVersion],
    [d.settings, work.settings, true],
    [d.category, work.category || dict.types[work.type]],
    [d.date, work.date ? formatDate(work.date, locale) : ""],
    [d.client, work.client || d.personal],
    [d.role, role],
  ];

  // JSON-LD CreativeWork for search engines
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: title,
    description: pick(work.summary, locale),
    url: `${SITE_URL}/${locale}/works/${work.slug}`,
    inLanguage: locale,
    dateCreated: work.date || undefined,
    image: cover,
    keywords: work.tags.join(", ") || undefined,
    genre: work.category || work.type,
    isBasedOn: work.sourceUrl || undefined,
    creator: pick(profile.name, locale) ? { "@type": "Person", name: pick(profile.name, locale) } : undefined,
    ...(video && { video: { "@type": "VideoObject", name: title, embedUrl: video.embedUrl, thumbnailUrl: video.thumbnail ?? cover, uploadDate: work.date || undefined } }),
  };

  return (
    <article className="container-x pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* ---------- title ---------- */}
      <header className="stagger py-12 md:py-14">
        <nav aria-label="Breadcrumb" className="text-label text-muted">
          <Link href={`/${locale}/works`} className="link-underline hover:text-text">
            {dict.nav.works}
          </Link>
          <span className="px-2">/</span>
          <Link href={`/${locale}/works?type=${work.type}`} className="link-underline hover:text-text">
            {dict.types[work.type]}
          </Link>
          {work.tool && (
            <>
              <span className="px-2">/</span>
              <Link href={`/${locale}/works?tool=${encodeURIComponent(work.tool.toLowerCase())}`} className="link-underline hover:text-text">
                {work.tool}
              </Link>
            </>
          )}
        </nav>
        <h1 className="text-h1 mt-5 max-w-[900px] text-balance">{title}</h1>
        <p className="mt-5 max-w-[720px] text-body text-muted">{pick(work.summary, locale)}</p>
        {work.tags.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {work.tags.map((t) => (
              <li key={t}>
                <Link href={`/${locale}/works?tag=${encodeURIComponent(t)}`} className="chip">
                  {t}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </header>

      {/* ---------- original post (media is not hosted here) ---------- */}
      {work.sourceUrl && (
        <section className="reveal flex flex-col gap-4 border-y border-text py-6 md:flex-row md:items-center md:justify-between" aria-label={d.source}>
          <div>
            <p className="text-label text-muted">{d.source}</p>
            <p className="mt-1 text-small text-muted">{d.sourceNote}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={work.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              {d.sourceVideo} <span className="arrow">↗</span>
            </a>
            {work.pageUrl && (
              <a href={work.pageUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                {d.sourcePage} <span className="arrow">↗</span>
              </a>
            )}
          </div>
        </section>
      )}

      {/* ---------- media ---------- */}
      {video ? (
        <VideoEmbed video={video} poster={work.coverUrl || video.thumbnail} title={title} playLabel={d.play} note={fill(d.videoNote, { provider: video.provider })} vertical={vertical} />
      ) : cover ? (
        <div className="border border-border bg-surface">
          <div className={`relative mx-auto ${vertical ? "aspect-[9/16] max-w-[480px]" : "aspect-video"} w-full`}>
            <Image src={cover} alt={title} fill priority sizes="(min-width: 1360px) 1200px, 100vw" unoptimized={!isOptimizable(cover)} className="object-contain" />
          </div>
        </div>
      ) : null}

      {/* ---------- body + meta ---------- */}
      <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-6 lg:col-span-7">
          {body && (
            <section className="reveal border-b border-border pb-8" aria-labelledby="about-title">
              <h2 id="about-title" className="text-h3 mb-4">
                {d.about}
              </h2>
              <Markdown text={body} />
            </section>
          )}
          {work.prompt && <PromptBlock title={d.prompt} text={work.prompt} copyLabel={d.copy} copiedLabel={d.copied} />}
          {work.negativePrompt && <PromptBlock title={d.negative} text={work.negativePrompt} copyLabel={d.copy} copiedLabel={d.copied} />}
          {note && (
            <section className="reveal pt-6" aria-labelledby="notes-title">
              <h2 id="notes-title" className="text-h3">
                {d.notes}
              </h2>
              <div className="mt-3">
                <Markdown text={note} />
              </div>
            </section>
          )}
          {work.gallery.length > 0 && (
            <section aria-label={d.gallery}>
              <ul className="grid grid-cols-2 gap-6 md:grid-cols-3">
                {work.gallery.map((src, i) => (
                  <li key={src}>
                    <a href={src} target="_blank" rel="noopener noreferrer" className="group relative block aspect-video overflow-hidden border border-border bg-surface">
                      <Image src={src} alt={`${title} — ${i + 1}`} fill sizes="(min-width: 1024px) 240px, 50vw" unoptimized={!isOptimizable(src)} className="object-cover transition-transform duration-200 group-hover:scale-[1.03]" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="lg:col-span-4 lg:col-start-9">
          <h2 className="text-label text-muted">{d.details}</h2>
          <dl className="mt-4">
            {meta
              .filter(([, v]) => v)
              .map(([k, v, mono]) => (
                <div key={k} className="flex items-baseline justify-between gap-6 border-b border-border py-3.5">
                  <dt className="text-label text-muted shrink-0">{k}</dt>
                  <dd className={`text-right ${mono ? "text-code" : "text-small"}`}>{v}</dd>
                </div>
              ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            {work.prompt && <CopyButton text={work.prompt} label={d.copyPrompt} copiedLabel={d.copied} className="btn btn-primary" />}
            <CopyButton label={d.shareLink} copiedLabel={d.linkCopied} className="btn btn-secondary" />
          </div>
        </aside>
      </div>

      {/* ---------- previous / next ---------- */}
      {(prev || next) && (
        <nav className="mt-20 grid gap-6 border-y border-muted py-6 md:grid-cols-2" aria-label="Previous / next">
          <div>
            {prev && (
              <Link href={`/${locale}/works/${prev.slug}`} className="group block">
                <span className="text-label text-muted">{d.previous}</span>
                <span className="text-h3 link-underline group-hover:decoration-accent mt-2 block">{pick(prev.title, locale)}</span>
              </Link>
            )}
          </div>
          <div className="md:text-right">
            {next && (
              <Link href={`/${locale}/works/${next.slug}`} className="group block">
                <span className="text-label text-muted">{d.next}</span>
                <span className="text-h3 link-underline group-hover:decoration-accent mt-2 block">{pick(next.title, locale)}</span>
              </Link>
            )}
          </div>
        </nav>
      )}

      {/* ---------- related ---------- */}
      {related.length > 0 && (
        <section className="mt-16" aria-labelledby="related-title">
          <SectionHeader id="related-title" label={d.relatedLabel} title={d.relatedTitle} />
          <ul className="mt-8 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {related.map((w) => (
              <li key={w.slug} className="reveal">
                <WorkCard work={toCard(w)} locale={locale} labels={cardLabels} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
