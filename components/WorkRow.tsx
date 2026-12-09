// One work as a single list row (Works page): type · title · watch original · copy prompt.
// Desktop: one line in 4 columns. Mobile: type + title on top, the two buttons underneath.
import Link from "next/link";
import { pick, type Locale } from "@/lib/i18n";
import { CopyButton } from "./CopyButton";
import type { CardLabels, CardWork } from "./WorkCard";

type Props = { work: CardWork; locale: Locale; labels: CardLabels; style?: React.CSSProperties };

export function WorkRow({ work, locale, labels, style }: Props) {
  const title = pick(work.title, locale);
  return (
    <li
      style={style}
      className="group relative grid gap-3 border-b border-border py-5 transition-colors duration-200 hover:bg-surface md:grid-cols-12 md:items-center md:gap-6 md:px-4"
    >
      {/* accent bar grows on the left edge on hover */}
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-y-100" />

      <p className="text-label text-muted md:col-span-2">{labels.types[work.type] ?? work.type}</p>

      <h3 className="md:col-span-6">
        <Link href={`/${locale}/works/${work.slug}`} className="text-h3 link-underline group-hover:decoration-accent">
          {title}
        </Link>
      </h3>

      <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
        {work.sourceUrl && (
          <a href={work.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary h-10 px-4" aria-label={`${labels.source}: ${title}`}>
            {labels.source} <span className="arrow">↗</span>
          </a>
        )}
        {work.prompt && (
          <CopyButton text={work.prompt} label={labels.copyPrompt} copiedLabel={labels.copied} icon ariaLabel={`${labels.copyPrompt}: ${title}`} className="btn btn-secondary h-10 px-4" />
        )}
      </div>
    </li>
  );
}
