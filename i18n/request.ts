import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { SHOP_TIME_ZONE } from "@/lib/market";

import { formats } from "./formats";
import { localeTags, routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    formats,
    timeZone: SHOP_TIME_ZONE,
    // One file per domain rather than one giant catalogue, so a translator can
    // be handed `content.json` without scrolling past the whole storefront.
    // `scripts/check-messages.mjs` enforces that the three locales stay in sync.
    messages: {
      ...(await import(`../messages/${locale}/common.json`)).default,
      ...(await import(`../messages/${locale}/home.json`)).default,
      ...(await import(`../messages/${locale}/catalog.json`)).default,
      ...(await import(`../messages/${locale}/content.json`)).default,
      ...(await import(`../messages/${locale}/help.json`)).default,
      ...(await import(`../messages/${locale}/legal.json`)).default,
      ...(await import(`../messages/${locale}/account.json`)).default,
      ...(await import(`../messages/${locale}/demo.json`)).default,
    },
    onError(error) {
      // A missing message must be loud in development and must never silently
      // fall back to another language in production.
      if (process.env.NODE_ENV !== "production") {
        console.error(error);
      }
    },
    getMessageFallback({ namespace, key }) {
      const path = [namespace, key].filter(Boolean).join(".");
      return `⚠️ ${path} [${localeTags[locale]}]`;
    },
  };
});
