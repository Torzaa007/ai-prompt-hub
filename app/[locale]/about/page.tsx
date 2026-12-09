// About: picture (only if avatar_url is set), bio, services list. No contact channels (user decision).
import type { Metadata } from "next";
import Image from "next/image";
import { SectionHeader } from "@/components/SectionHeader";
import { getDictionary } from "@/lib/dictionaries";
import { defaultLocale, isLocale, pick, type Locale } from "@/lib/i18n";
import { isOptimizable } from "@/lib/images";
import { alternates, ogFallback } from "@/lib/seo";
import { getProfile } from "@/lib/sheets";

async function resolveLocale(params: PageProps<"/[locale]/about">["params"]): Promise<Locale> {
  const raw = (await params).locale;
  return isLocale(raw) ? raw : defaultLocale;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const profile = await getProfile();
  const title = getDictionary(locale).nav.about;
  const description = pick(profile.bio, locale);
  return { title, description, alternates: alternates(locale, "/about"), openGraph: { title, description, images: ogFallback(locale) } };
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  const profile = await getProfile();
  const name = pick(profile.name, locale);
  // services: "Name — description, Name — description"
  const services = pick(profile.services, locale)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const [title, ...rest] = s.split(/\s+[—–:]\s+|\s+-\s+/);
      return { title, desc: rest.join(" — ") };
    });

  return (
    <div className="container-x pb-24">
      {/* ---------- intro ---------- */}
      <section className="grid gap-12 py-16 md:py-20 lg:grid-cols-12 lg:gap-6">
        {/* Picture frame only when avatar_url is set; otherwise the text uses the full width */}
        {profile.avatarUrl && (
          <div className="lg:col-span-4">
            <div className="relative aspect-[4/5] max-w-[384px] overflow-hidden border border-border bg-surface">
              <Image src={profile.avatarUrl} alt={name} fill priority sizes="384px" unoptimized={!isOptimizable(profile.avatarUrl)} className="object-cover" />
            </div>
          </div>
        )}
        <div className={`stagger ${profile.avatarUrl ? "lg:col-span-7 lg:col-start-6" : "lg:col-span-12"}`}>
          <p className="text-label text-muted">{dict.about.kicker}</p>
          <h1 className="text-display mt-5">{name}</h1>
          {pick(profile.headline, locale) && <p className="text-h3 mt-5 text-muted">{pick(profile.headline, locale)}</p>}
          <p className="mt-6 max-w-[768px] whitespace-pre-line text-body">{pick(profile.bio, locale)}</p>
        </div>
      </section>

      {/* ---------- services ---------- */}
      {services.length > 0 && (
        <section className="pb-24" aria-labelledby="services-title">
          <SectionHeader id="services-title" index="01" label={dict.about.servicesLabel} title={dict.about.servicesTitle} />
          <ol className="mt-8">
            {services.map((s, i) => (
              <li key={s.title} className="reveal grid gap-2 border-b border-border py-6 md:grid-cols-12 md:gap-6">
                <span className="text-label text-muted md:col-span-1 md:pt-1.5">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-h3 md:col-span-5">{s.title}</span>
                {s.desc && <span className="text-small text-muted md:col-span-6 md:pt-1">{s.desc}</span>}
              </li>
            ))}
          </ol>
        </section>
      )}

    </div>
  );
}
