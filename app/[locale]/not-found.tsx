// 404 inside the locale layout (header/footer kept). The locale comes from the root param.
import Link from "next/link";
import { locale as rootLocale } from "next/root-params";
import { getDictionary } from "@/lib/dictionaries";
import { defaultLocale, isLocale } from "@/lib/i18n";

export default async function NotFound() {
  const raw = (await rootLocale()) ?? defaultLocale;
  const locale = isLocale(raw) ? raw : defaultLocale;
  const t = getDictionary(locale).notFound;
  return (
    <section className="container-x py-24 md:py-40">
      <p className="text-label text-muted">{t.label}</p>
      <h1 className="text-display mt-6">{t.title}</h1>
      <p className="mt-6 max-w-[600px] text-body text-muted">{t.body}</p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link href={`/${locale}`} className="btn btn-primary">
          {t.home}
        </Link>
        <Link href={`/${locale}/works`} className="btn btn-secondary">
          {t.works}
        </Link>
      </div>
    </section>
  );
}
