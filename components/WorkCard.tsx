// Work card (Home, Works, Related). Used from server and client components, so it has no server-only imports.
import Link from "next/link";
import { pick, type Locale, type Localized } from "@/lib/i18n";
import { Cover } from "./Cover";
import { CopyButton } from "./CopyButton";

/** The slim subset of Work a card needs (also what the Works page sends to the browser). */
export type CardWork = {
  slug: string;
  type: "image" | "video" | "text";
  title: Localized;
  summary: Localized;
  tool: string;
  toolVersion: string;
  prompt: string;
  coverUrl: string;
  videoUrl: string;
  sourceUrl: string;
  aspect: string;
  tags: string[];
  date: string;
};

export type CardLabels = { copyPrompt: string; copied: string; source: string; types: Record<string, string> };

type Props = {
  work: CardWork;
  locale: Locale;
  labels: CardLabels;
  size?: "default" | "large";
  priority?: boolean;
};

export function WorkCard({ work, locale, labels, size = "default", priority = false }: Props) {
  const title = pick(work.title, locale);
  const tool = [work.tool, work.toolVersion].filter(Boolean).join(" ");
  const meta = [tool, labels.types[work.type] ?? work.type].filter(Boolean).join(" · ");
  const sizes = size === "large" ? "(min-width: 1024px) 792px, 100vw" : "(min-width: 1024px) 384px, (min-width: 768px) 50vw, 100vw";

  return (
    <article className="group flex h-full flex-col">
      <Link href={`/${locale}/works/${work.slug}`} className="block focus-visible:outline-offset-4">
        {/* Title first: what the work is */}
        <p className="text-label text-muted">{meta}</p>
        <h3 className={`${size === "large" ? "text-h2" : "text-h3"} link-underline mt-2 group-hover:decoration-accent`}>{title}</h3>
        {pick(work.summary, locale) && <p className="mt-2 line-clamp-2 text-small text-muted">{pick(work.summary, locale)}</p>}
        {/* Prompt preview (or cover picture); nothing is laid over it */}
        <div className="relative mt-4 aspect-video overflow-hidden border border-border bg-surface transition-colors duration-200 group-hover:border-text">
          <Cover work={work} alt={title} sizes={sizes} priority={priority} zoom />
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-x-100" />
        </div>
      </Link>
      {/* Actions: links cannot be nested, so they sit outside the card link */}
      {(work.sourceUrl || work.prompt) && (
        <div className="mt-4 flex flex-wrap gap-3">
          {work.sourceUrl && (
            <a href={work.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary h-10 px-4" aria-label={`${labels.source}: ${title}`}>
              {labels.source} <span className="arrow">↗</span>
            </a>
          )}
          {work.prompt && (
            <CopyButton text={work.prompt} label={labels.copyPrompt} copiedLabel={labels.copied} icon ariaLabel={`${labels.copyPrompt}: ${title}`} className="btn btn-secondary h-10 px-4" />
          )}
        </div>
      )}
    </article>
  );
}

/** Strip a full Work down to the card fields. */
export function toCard(w: CardWork): CardWork {
  const { slug, type, title, summary, tool, toolVersion, prompt, coverUrl, videoUrl, sourceUrl, aspect, tags, date } = w;
  return { slug, type, title, summary, tool, toolVersion, prompt, coverUrl, videoUrl, sourceUrl, aspect, tags, date };
}
