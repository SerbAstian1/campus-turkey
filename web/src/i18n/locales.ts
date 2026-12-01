/**
 * The locales this site serves, and the URL scheme that carries them.
 *
 * This module is deliberately free of React and of Next: it is imported by the
 * middleware (Edge runtime), by server components, by client components and by the
 * build scripts. Anything that cannot run in all four does not belong here.
 *
 * **English is not prefixed.** `/study` is English; `/ar/study` is Arabic. The
 * prototype published unprefixed addresses and handoff note 6 is explicit that those
 * are the ones already shared — moving English to `/en/study` would break every link
 * in the wild to gain nothing.
 */

export const DEFAULT_LOCALE = "en" as const;

/**
 * Locale codes are lowercase in URLs and uppercase in the switcher.
 */
export const LOCALES = [
  "en", "ar", "fr", "tr", "es",
] as const;


/**
 * The locales advertised to search engines. Turkish remains available in the switcher,
 * but is held out of hreflang until its catalogue meets the coverage floor. */
export const ADVERTISED_LOCALES = [DEFAULT_LOCALE, "ar", "fr", "es"] as const;

/** The share of the English catalogue a locale must carry before it may be advertised. */
export const ADVERTISED_COVERAGE_FLOOR = 0.9;

export type Locale = (typeof LOCALES)[number];

/** Right-to-left scripts. Drives `dir` on `<html>` and the design system's RTL layout. */
export const RTL_LOCALES = new Set<Locale>(["ar"]);

export const isRtl = (locale: Locale): boolean => RTL_LOCALES.has(locale);

export const dirFor = (locale: Locale): "ltr" | "rtl" => (isRtl(locale) ? "rtl" : "ltr");

/**
 * Display names, in the language itself.
 */
export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
  fr: "Français",
  tr: "Türkçe",
  es: "Español",
};

/**
 * BCP 47 tags for `hreflang` and the `lang` attribute.
 *
 * URL locale tags for `hreflang` and the document `lang` attribute.
 */
export const BCP47: Record<Locale, string> = {
  en: "en", ar: "ar", fr: "fr", tr: "tr", es: "es",
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/**
 * The path a locale's version of `path` lives at.
 *
 * `pathFor("/study", "ar")` → `/ar/study`
 * `pathFor("/study", "en")` → `/study`
 */
export function localePath(path: string, locale: Locale): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/**
 * Split a pathname into its locale and the path underneath.
 *
 * `/ar/study` → `{ locale: "ar", path: "/study" }`
 * `/study`    → `{ locale: "en", path: "/study" }`
 *
 * Used by the middleware to rewrite, and by the language switcher to move between
 * locales without losing the page the visitor is on — switching to Arabic from
 * `/universities/bilkent-university` should land on the Arabic version of that page,
 * not on the Arabic homepage.
 */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const [, first = "", ...rest] = pathname.split("/");
  if (isLocale(first) && first !== DEFAULT_LOCALE) {
    return { locale: first, path: `/${rest.join("/")}`.replace(/\/$/, "") || "/" };
  }
  return { locale: DEFAULT_LOCALE, path: pathname || "/" };
}
