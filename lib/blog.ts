import { allArticles, type Article } from "content-collections";

import { localeTags, type Locale } from "@/i18n/routing";

export type { Article };

/**
 * Articles live in `content/blog/<locale>/*.mdx` and are compiled by Content
 * Collections. Drafts never reach the site, and the order is always newest
 * first so callers never have to sort.
 *
 * Every accessor takes a locale: an article is only ever shown in the language
 * it was written in. A half-translated blog — French bodies under an English
 * heading — is worse than a blog that says nothing is available yet.
 */
const published: Article[] = allArticles
  .filter((article) => !article.draft)
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export function articles(locale: Locale): Article[] {
  return published.filter((article) => article.locale === locale);
}

/** Every article in every language — for the sitemap, which needs them all. */
export function allPublishedArticles(): Article[] {
  return published;
}

export function getArticle(
  handle: string,
  locale: Locale
): Article | undefined {
  return published.find(
    (article) => article.handle === handle && article.locale === locale
  );
}

/**
 * The same article in another language, matched on `translationKey`. Returns
 * `undefined` when that language has no version yet, which is what keeps
 * `hreflang` from pointing at a page that does not exist.
 */
export function translatedArticle(
  article: Article,
  locale: Locale
): Article | undefined {
  return published.find(
    (candidate) =>
      candidate.translationKey === article.translationKey &&
      candidate.locale === locale
  );
}

export function articleThemes(locale: Locale): string[] {
  return [...new Set(articles(locale).flatMap((article) => article.tags))].sort(
    (a, b) => a.localeCompare(b, localeTags[locale])
  );
}

export function articlesByTheme(locale: Locale, theme?: string): Article[] {
  const scoped = articles(locale);

  return theme
    ? scoped.filter((article) => article.tags.includes(theme))
    : scoped;
}

/** Other articles in the same language, most thematically related first. */
export function relatedArticles(
  article: Article,
  locale: Locale,
  limit = 3
): Article[] {
  const sharedTags = (candidate: Article) =>
    candidate.tags.filter((tag) => article.tags.includes(tag)).length;

  return articles(locale)
    .filter((candidate) => candidate.handle !== article.handle)
    .sort((a, b) => sharedTags(b) - sharedTags(a))
    .slice(0, limit);
}
