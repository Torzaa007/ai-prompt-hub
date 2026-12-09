// Locale helpers shared by server and client code (no dictionaries here, so client bundles stay small).

export const locales = ["th", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "th";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export type Localized = { th: string; en: string };

/** Pick the text for a locale; an empty English cell falls back to Thai (brief rule). */
export function pick(field: Localized, locale: Locale): string {
  return locale === "en" && field.en.trim() ? field.en : field.th;
}

/** "2026-11-20" → "20 Nov 2026" / "20 พ.ย. 2569". Returns the raw string if it is not a date. */
export function formatDate(date: string, locale: Locale): string {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return new Intl.DateTimeFormat(locale === "th" ? "th-TH" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

/** Replace {name} placeholders in dictionary strings. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));
}
