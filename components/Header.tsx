"use client";
// Top bar: logo, Works / About (active link in --accent), TH/EN switch, theme toggle.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { LOCALE_COOKIE, locales, type Locale } from "@/lib/i18n";

/** Save the chosen language for 1 year; proxy.ts reads it when a visitor opens "/". */
function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

type Props = {
  locale: Locale;
  siteName: string;
  labels: { works: string; about: string; switchLang: string; toggleTheme: string; skip: string };
};

export function Header({ locale, siteName, labels }: Props) {
  const pathname = usePathname() ?? `/${locale}`;
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const rest = pathname.replace(/^\/(th|en)(?=\/|$)/, ""); // path without the locale prefix
  const nav = [
    { href: `/${locale}/works`, label: labels.works, active: rest.startsWith("/works") },
    { href: `/${locale}/about`, label: labels.about, active: rest.startsWith("/about") },
  ];

  function switchTo(target: Locale) {
    rememberLocale(target);
    router.push(`/${target}${rest}${window.location.search}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-text focus:px-3 focus:py-2 focus:text-bg">
        {labels.skip}
      </a>
      <div className="container-x flex h-[72px] items-center justify-between gap-4">
        <Link href={`/${locale}`} className="flex items-center gap-2.5 text-label font-semibold">
          <span aria-hidden="true" className="block size-3 bg-text" />
          {siteName}
        </Link>
        <nav className="flex items-center gap-5 md:gap-8" aria-label="Main">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={n.active ? "page" : undefined}
              className={`text-label link-underline ${n.active ? "text-accent" : "text-muted hover:text-text"}`}
            >
              {n.label}
            </Link>
          ))}
          <span aria-hidden="true" className="hidden h-4 w-px bg-border sm:block" />
          <div className="flex items-center gap-1 text-label" role="group" aria-label={labels.switchLang}>
            {locales.map((l, i) => (
              <span key={l} className="flex items-center gap-1">
                {i > 0 && <span className="text-muted">/</span>}
                <button
                  type="button"
                  onClick={() => l !== locale && switchTo(l)}
                  aria-pressed={l === locale}
                  lang={l}
                  className={`px-0.5 uppercase ${l === locale ? "text-text" : "text-muted hover:text-text"}`}
                >
                  {l}
                </button>
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            aria-label={labels.toggleTheme}
            className="grid size-8 place-items-center border border-border hover:border-text"
          >
            {/* Both icons rendered; CSS shows the right one → no hydration flash */}
            <svg className="dark:hidden" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M13.5 9.5A6 6 0 0 1 6.5 2.5a6 6 0 1 0 7 7Z" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <svg className="hidden dark:block" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.2" />
              <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6 13 13M3 13l1.4-1.4M11.6 4.4 13 3" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </button>
        </nav>
      </div>
    </header>
  );
}
