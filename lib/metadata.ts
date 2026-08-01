import type { Metadata } from "next";

import { getPathname } from "@/i18n/navigation";
import { defaultLocale, locales, type Locale } from "@/i18n/routing";
import { baseUrl } from "@/lib/utils";

type Href = Parameters<typeof getPathname>[0]["href"];

export function absoluteUrl(href: Href, locale: Locale) {
  return `${baseUrl}${getPathname({ href, locale })}`;
}

/**
 * Canonical + reciprocal `hreflang` for one route.
 *
 * The keys are bare language codes rather than the `fr-CA` tags used for
 * formatting: there is a single variant per language, so `fr` is the honest
 * signal — `fr-CA` would tell Google the page is for Canada only. `x-default`
 * points at English, which is the prefix-less base language.
 */
export function alternates(href: Href, locale: Locale): Metadata["alternates"] {
  const languages: Record<string, string> = {};

  for (const entry of locales) {
    languages[entry] = absoluteUrl(href, entry);
  }

  languages["x-default"] = absoluteUrl(href, defaultLocale);

  return {
    canonical: absoluteUrl(href, locale),
    languages,
  };
}
