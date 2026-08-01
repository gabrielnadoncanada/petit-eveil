import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { ArticleCard } from "@/components/blog/article-card";
import { NewsletterForm } from "@/components/newsletter-form";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { articleThemes, articlesByTheme } from "@/lib/blog";
import { alternates } from "@/lib/metadata";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Blog" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/blog", locale),
  };
}

export default async function BlogPage(props: {
  params: Promise<{ locale: Locale }>;
  searchParams?: Promise<{ theme?: string }>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  const t = await getTranslations("Blog");

  return (
    <>
      <div className="border-b bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="mt-3 text-balance">{t("title")}</h1>
          <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {t("intro")}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* The theme filter reads a search param, which only exists per
            request — everything above stays in the prerendered shell. */}
        <Suspense fallback={<ArticleListSkeleton />}>
          <ArticleList locale={locale} searchParams={props.searchParams} />
        </Suspense>

        <section
          aria-labelledby="blog-newsletter-title"
          className="mt-16 rounded-2xl bg-secondary/50 px-6 py-10 sm:px-10"
        >
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <div>
              <h2 id="blog-newsletter-title" className="text-balance text-2xl">
                {t("newsletterTitle")}
              </h2>
              <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
                {t("newsletterDescription")}
              </p>
            </div>
            <NewsletterForm />
          </div>
        </section>
      </div>
    </>
  );
}

async function ArticleList({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams?: Promise<{ theme?: string }>;
}) {
  const t = await getTranslations("Blog");
  const { theme } = (await searchParams) ?? {};

  const themes = articleThemes(locale);
  const filtered = articlesByTheme(locale, theme);
  const [featured, ...rest] = filtered;

  return (
    <>
      <nav aria-label={t("filterByTheme")} className="flex flex-wrap gap-2">
        <ThemeChip label={t("allArticles")} active={!theme} />
        {themes.map((item) => (
          <ThemeChip
            key={item}
            theme={item}
            label={item}
            active={theme === item}
          />
        ))}
      </nav>

      {filtered.length === 0 ? (
        <p className="mt-16 text-center text-muted-foreground">
          {theme ? t("noArticlesInTheme") : t("empty")}
        </p>
      ) : (
        <>
          {featured ? (
            <ArticleCard article={featured} featured className="mt-8" />
          ) : null}

          {rest.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((article) => (
                <ArticleCard key={article.handle} article={article} />
              ))}
            </div>
          ) : null}
        </>
      )}
    </>
  );
}

function ArticleListSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-9 w-28 animate-pulse rounded-full bg-secondary/50"
          />
        ))}
      </div>
      <div className="mt-8 h-64 animate-pulse rounded-xl bg-secondary/50" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="h-72 animate-pulse rounded-xl bg-secondary/50"
          />
        ))}
      </div>
    </div>
  );
}

function ThemeChip({
  theme,
  label,
  active,
}: {
  theme?: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={{ pathname: "/blog", query: theme ? { theme } : {} }}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-full border px-4 py-1.5 text-sm transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary"
      )}
    >
      {label}
    </Link>
  );
}
