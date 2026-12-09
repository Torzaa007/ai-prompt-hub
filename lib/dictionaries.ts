// Server-side dictionary loader for the site's own UI text (menus, buttons, labels).
import th from "@/dictionaries/th.json";
import en from "@/dictionaries/en.json";
import type { Locale } from "./i18n";

export type Dict = typeof th;

const dictionaries: Record<Locale, Dict> = { th, en };

export function getDictionary(locale: Locale): Dict {
  return dictionaries[locale];
}
