import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Prose } from "@/components/prose";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { alternates } from "@/lib/metadata";
import { getPage, isShopifyConfigured } from "@/lib/shopify";

/** Turns `materiaux-et-securite` into `Materiaux et securite`-ish wording. */
function humanize(handle: string) {
  const text = handle.replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export async function generateMetadata(props: {
  params: Promise<{ locale: Locale; page: string }>;
}): Promise<Metadata> {
  const { locale, page: handle } = await props.params;
  const page = await getPage(handle);

  const routeAlternates = alternates(
    { pathname: "/[page]", params: { page: handle } },
    locale
  );

  if (!page) {
    return { title: humanize(handle), alternates: routeAlternates };
  }

  return {
    title: page.seo?.title || page.title,
    description: page.seo?.description || page.bodySummary,
    alternates: routeAlternates,
    openGraph: {
      publishedTime: page.createdAt,
      modifiedTime: page.updatedAt,
      type: "article",
    },
  };
}

/**
 * The one route that is rendered on demand.
 *
 * Its handle comes from the Shopify CMS, so there is no set of params to
 * pre-render and no way to know at build time which pages exist. Every other
 * route in the storefront is part of the static shell.
 */
export default function Page(props: {
  params: Promise<{ locale: Locale; page: string }>;
}) {
  // `params` is deliberately not awaited here: touching it would make the
  // shared shell per-request too.
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CmsPageBody params={props.params} />
    </Suspense>
  );
}

function PageSkeleton() {
  return (
    <div
      className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8"
      aria-hidden="true"
    >
      <div className="h-10 w-2/3 animate-pulse rounded-lg bg-secondary/50" />
      <div className="mt-8 h-64 animate-pulse rounded-lg bg-secondary/50" />
    </div>
  );
}

async function CmsPageBody({
  params,
}: {
  params: Promise<{ locale: Locale; page: string }>;
}) {
  const { locale, page: handle } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("CmsPage");
  const format = await getFormatter();
  const page = await getPage(handle);

  // Without a store there is no CMS to read from, so the route explains itself
  // rather than returning a 404 for every footer link.
  if (!page && !isShopifyConfigured) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <h1 className="text-balance">{humanize(handle)}</h1>
        <p className="mt-5 leading-relaxed text-muted-foreground">
          {t.rich("cmsHint", {
            em: (chunks) => <em>{chunks}</em>,
            code: () => (
              <code className="rounded bg-secondary px-1.5 py-0.5 text-sm">
                {handle}
              </code>
            ),
          })}
        </p>
        <Button className="mt-8" nativeButton={false} render={<Link href="/shop" />}>
          {t("backToShop")}
        </Button>
      </div>
    );
  }

  if (!page) return notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-balance">{page.title}</h1>
      <Prose className="mt-8" html={page.body} />
      <p className="mt-10 text-xs text-muted-foreground">
        {/* A CMS timestamp is a real instant, so it reads in the shop's zone. */}
        {t("lastUpdated", {
          date: format.dateTime(new Date(page.updatedAt), "instant"),
        })}
      </p>
    </div>
  );
}
