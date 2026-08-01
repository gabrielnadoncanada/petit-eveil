import { ArrowLeftIcon, ClockIcon } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";

import { ArticleBody } from "@/components/blog/article-body";
import { ArticleCard } from "@/components/blog/article-card";
import { NewsletterForm } from "@/components/newsletter-form";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { Link } from "@/i18n/navigation";
import { defaultLocale, locales, type Locale } from "@/i18n/routing";
import {
  allPublishedArticles,
  getArticle,
  relatedArticles,
  translatedArticle,
} from "@/lib/blog";
import { absoluteUrl } from "@/lib/metadata";
import { COMPANY_NAME } from "@/lib/site";
import { baseUrl } from "@/lib/utils";

export function generateStaticParams() {
  return allPublishedArticles().map((article) => ({
    locale: article.locale,
    handle: article.handle,
  }));
}

/**
 * An article only gets a `hreflang` entry for the languages it was actually
 * translated into — the slugs differ per language, so the alternates are built
 * from `translationKey` rather than from the route.
 */
function articleAlternates(handle: string, locale: Locale) {
  const article = getArticle(handle, locale);
  if (!article) return undefined;

  const languages: Record<string, string> = {};

  for (const entry of locales) {
    const translation = translatedArticle(article, entry);
    if (!translation) continue;

    languages[entry] = absoluteUrl(
      { pathname: "/blog/[handle]", params: { handle: translation.handle } },
      entry
    );
  }

  const fallback = translatedArticle(article, defaultLocale);

  return {
    canonical: absoluteUrl(
      { pathname: "/blog/[handle]", params: { handle: article.handle } },
      locale
    ),
    languages: fallback
      ? { ...languages, "x-default": languages[defaultLocale]! }
      : languages,
  };
}

export async function generateMetadata(props: {
  params: Promise<{ locale: Locale; handle: string }>;
}): Promise<Metadata> {
  const { locale, handle } = await props.params;
  const article = getArticle(handle, locale);

  if (!article) {
    const t = await getTranslations({ locale, namespace: "Blog" });
    return { title: t("notFoundTitle") };
  }

  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    alternates: articleAlternates(handle, locale),
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt,
      authors: [article.author],
      images: [{ url: article.image, alt: article.imageAlt ?? article.title }],
    },
  };
}

export default async function ArticlePage(props: {
  params: Promise<{ locale: Locale; handle: string }>;
}) {
  const { locale, handle } = await props.params;
  setRequestLocale(locale);

  const t = await getTranslations("Blog");
  const shop = await getTranslations("Shop");
  const format = await getFormatter();

  const article = getArticle(handle, locale);

  if (!article) return notFound();

  const related = relatedArticles(article, locale);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    inLanguage: locale,
    image: `${baseUrl}${article.image}`,
    author: { "@type": "Person", name: article.author },
    publisher: { "@type": "Organization", name: COMPANY_NAME },
    mainEntityOfPage: absoluteUrl(
      { pathname: "/blog/[handle]", params: { handle: article.handle } },
      locale
    ),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />}>
                {shop("breadcrumbHome")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/blog" />}>
                {t("eyebrow")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{article.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <article className="mx-auto max-w-3xl px-4 pb-8 sm:px-6 lg:px-8">
        <header>
          <div className="flex flex-wrap items-center gap-2">
            {article.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>

          <h1 className="mt-4 text-balance">{article.title}</h1>

          <p className="mt-5 text-pretty text-lg leading-relaxed text-muted-foreground">
            {article.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">
              {article.author}
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={article.publishedAt}>
              {format.dateTime(new Date(article.publishedAt), "long")}
            </time>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1">
              <ClockIcon className="size-3.5" aria-hidden="true" />
              {t("readingTimeLong", { minutes: article.readingMinutes })}
            </span>
          </div>
        </header>

        <div className="relative mt-8 aspect-16/9 overflow-hidden rounded-2xl bg-secondary/50">
          <Image
            src={article.image}
            alt={article.imageAlt ?? article.title}
            fill
            priority
            sizes="(min-width: 768px) 48rem, 100vw"
            className="object-cover"
          />
        </div>

        <div className="mt-10">
          <ArticleBody code={article.mdx} />
        </div>

        <Separator className="my-10" />

        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          {t("backToAll")}
        </Link>
      </article>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section
          aria-labelledby="article-newsletter-title"
          className="mt-6 rounded-2xl bg-secondary/50 px-6 py-10 sm:px-10"
        >
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <div>
              <h2
                id="article-newsletter-title"
                className="text-balance text-2xl"
              >
                {t("articleNewsletterTitle")}
              </h2>
              <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
                {t("articleNewsletterDescription")}
              </p>
            </div>
            <NewsletterForm />
          </div>
        </section>

        {related.length > 0 ? (
          <section className="mt-16" aria-labelledby="related-articles-title">
            <h2 id="related-articles-title" className="text-balance">
              {t("readNext")}
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ArticleCard key={item.handle} article={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
