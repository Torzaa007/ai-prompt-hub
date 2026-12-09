// Footer: copyright only (no contact channels: user decision).
import type { Profile } from "@/lib/sheets";
import { pick, type Locale } from "@/lib/i18n";

export function Footer({ profile, locale, siteName, tagline }: { profile: Profile; locale: Locale; siteName: string; tagline: string }) {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="container-x flex flex-col gap-4 py-10 md:flex-row md:items-center md:justify-between">
        <p className="text-small text-muted">
          © {profile.year} {pick(profile.name, locale) || siteName} · {tagline}
        </p>
      </div>
    </footer>
  );
}
