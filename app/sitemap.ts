import type { MetadataRoute } from "next";

import { locales, type Locale } from "@/i18n/routing";
import { allPublishedArticles, translatedArticle } from "@/lib/blog";
import { absoluteUrl } from "@/lib/metadata";
import { getCollections, getPages, getProducts } from "@/lib/shopify";

type Href = Parameters<typeof absoluteUrl>[0];

export const dynamic = "force-dynamic";

/**
 * Emits one entry per locale for every route, each carrying the reciprocal
 * `alternates.languages` map. A sitemap that listed only one language would
 * leave two thirds of the storefront undiscovered.
 */
function localizedEntries(
  href: Href,
  lastModified: string
): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, absoluteUrl(href, locale)])
  );

  return locales.map((locale) => ({
    url: absoluteUrl(href, locale),
    lastModified,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date().toISOString();

  const staticRoutes: Href[] = [
    "/",
    "/shop",
    "/blog",
    "/about",
    "/faq",
    "/contact",
    "/shipping-and-returns",
    "/order-tracking",
    "/secure-payments",
    "/privacy-policy",
    "/terms-and-conditions",
    "/accessibility",
  ];

  const staticEntries = staticRoutes.flatMap((href) =>
    localizedEntries(href, now)
  );

  // Article slugs differ per language, so their alternates are resolved from
  // `translationKey` rather than assumed to share a handle.
  const articleEntries: MetadataRoute.Sitemap = allPublishedArticles().map(
    (article) => {
      const languages: Record<string, string> = {};

      for (const locale of locales) {
        const translation = translatedArticle(article, locale);
        if (!translation) continue;

        languages[locale] = absoluteUrl(
          {
            pathname: "/blog/[handle]",
            params: { handle: translation.handle },
          },
          locale
        );
      }

      return {
        url: absoluteUrl(
          { pathname: "/blog/[handle]", params: { handle: article.handle } },
          article.locale as Locale
        ),
        lastModified: new Date(article.publishedAt).toISOString(),
        alternates: { languages },
      };
    }
  );

  const collectionsPromise = getCollections().then((collections) =>
    collections.flatMap((collection) =>
      localizedEntries(
        {
          pathname: "/shop/[collection]",
          params: { collection: collection.handle },
        },
        collection.updatedAt
      )
    )
  );

  const productsPromise = getProducts({}).then((products) =>
    products
      .filter((product) => !product.comingSoon)
      .flatMap((product) =>
        localizedEntries(
          { pathname: "/product/[handle]", params: { handle: product.handle } },
          product.updatedAt
        )
      )
  );

  const pagesPromise = getPages().then((pages) =>
    pages.flatMap((page) =>
      localizedEntries(
        { pathname: "/[page]", params: { page: page.handle } },
        page.updatedAt
      )
    )
  );

  let fetchedRoutes: MetadataRoute.Sitemap = [];

  try {
    fetchedRoutes = (
      await Promise.all([collectionsPromise, productsPromise, pagesPromise])
    ).flat();
  } catch (error) {
    // A sitemap is not worth failing the whole route over.
    console.error("Sitemap generation failed", error);
  }

  return [...staticEntries, ...articleEntries, ...fetchedRoutes];
}
