import { getPathname } from "@/i18n/navigation";
import { defaultLocale, type Locale } from "@/i18n/routing";
import type { NavLink } from "@/lib/site";

/**
 * Resolves a `NavLink` to a ready-to-use href for the given locale.
 *
 * Menus are the one place that needs a plain string rather than the typed
 * `Link` from `@/i18n/navigation`: some entries carry a fragment (`#values`)
 * and the typed href has no room for one. Everything else in the app should
 * keep using the typed `Link`.
 */
export function navHref(link: NavLink, locale: Locale): string {
  const pathname = getPathname({
    href: link.params
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ({ pathname: link.pathname, params: link.params } as any)
      : link.pathname,
    locale,
  });

  const query = link.query
    ? `?${new URLSearchParams(link.query).toString()}`
    : "";
  const hash = link.hash ? `#${link.hash}` : "";

  return `${pathname}${query}${hash}`;
}

/**
 * Prefixes a path that Shopify handed us (`/search/eveil`) with the active
 * locale. Shopify knows nothing about our routing, so the base language keeps
 * its prefix-less URLs and the others get theirs.
 */
export function localizeRawPath(path: string, locale: Locale): string {
  if (locale === defaultLocale) {
    return path;
  }

  return `/${locale}${path.startsWith("/") ? path : `/${path}`}`;
}
