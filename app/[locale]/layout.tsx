// Root layout per language: <html lang>, fonts, theme provider, header and footer.
import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans_Thai } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import { getDictionary } from "@/lib/dictionaries";
import { defaultLocale, isLocale, locales, pick, type Locale } from "@/lib/i18n";
import { alternates, SITE_URL } from "@/lib/seo";
import { getProfile } from "@/lib/sheets";
import "../globals.css";

const plexThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-thai",
  display: "swap",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const toLocale = (v: string): Locale => (isLocale(v) ? v : defaultLocale);

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const dict = getDictionary(locale);
  const profile = await getProfile();
  const siteName = pick(profile.name, locale) || dict.meta.siteName;
  const description = pick(profile.intro, locale) || dict.meta.description;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: siteName, template: `%s — ${siteName}` },
    description,
    alternates: alternates(locale, ""),
    openGraph: {
      type: "website",
      siteName,
      title: siteName,
      description,
      locale: locale === "th" ? "th_TH" : "en_US",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const locale = toLocale((await params).locale);
  const dict = getDictionary(locale);
  const profile = await getProfile();
  const siteName = pick(profile.name, locale) || dict.meta.siteName;

  return (
    // suppressHydrationWarning: next-themes adds the theme class before React hydrates
    <html lang={locale} className={`${plexThai.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col bg-bg text-text">
        <Providers>
          <div aria-hidden="true" className="scroll-progress" />
          <Header
            locale={locale}
            siteName={siteName}
            labels={{
              works: dict.nav.works,
              about: dict.nav.about,
              switchLang: dict.nav.switchLang,
              toggleTheme: dict.nav.toggleTheme,
              skip: dict.nav.skip,
            }}
          />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer profile={profile} locale={locale} siteName={siteName} tagline={dict.footer.tagline} />
        </Providers>
      </body>
    </html>
  );
}
