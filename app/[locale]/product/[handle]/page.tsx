import {
  CheckIcon,
  HeartIcon,
  LeafIcon,
  LockIcon,
  TruckIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Price } from "@/components/price";
import { BuyBox } from "@/components/product/buy-box";
import { Gallery } from "@/components/product/gallery";
import { ProductDetailsTabs } from "@/components/product/product-details-tabs";
import {
  ProductGrid,
  ProductGridSkeleton,
} from "@/components/product/product-grid";
import { ProductReviews } from "@/components/product/product-reviews";
import { RatingStars } from "@/components/rating-stars";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link, redirect } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { HIDDEN_PRODUCT_TAG } from "@/lib/constants";
import { alternates } from "@/lib/metadata";
import {
  getProduct,
  getProductRecommendations,
  getProductReviews,
  getProductHandles,
} from "@/lib/shopify";

/**
 * Pre-renders every product in every language. Without a known set of params a
 * dynamic route cannot be part of the static shell at all; a handle that is
 * not listed here still renders on demand.
 */
export async function generateStaticParams() {
  const handles = await getProductHandles();

  return routing.locales.flatMap((locale) =>
    handles.map((handle) => ({ locale, handle }))
  );
}

export async function generateMetadata(props: {
  params: Promise<{ locale: Locale; handle: string }>;
}): Promise<Metadata> {
  const { locale, handle } = await props.params;
  const product = await getProduct(handle);

  // A coming-soon product is announced on the grids but has no page yet; the
  // page itself redirects, so metadata only has to stay out of the index.
  if (!product || product.comingSoon) {
    return { robots: { index: false, follow: false } };
  }

  const { url, width, height, altText: alt } = product.featuredImage || {};
  const indexable = !product.tags.includes(HIDDEN_PRODUCT_TAG);

  return {
    title: product.seo.title || product.title,
    description: product.seo.description || product.description,
    alternates: alternates(
      { pathname: "/product/[handle]", params: { handle } },
      locale
    ),
    robots: {
      index: indexable,
      follow: indexable,
      googleBot: { index: indexable, follow: indexable },
    },
    openGraph: url ? { images: [{ url, width, height, alt }] } : null,
  };
}

/** Pulls the `<li>` bullets out of the merchant description for the buy box. */
function extractHighlights(descriptionHtml: string) {
  return Array.from(descriptionHtml.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi))
    .map((match) => match[1]!.replace(/<[^>]+>/g, "").trim())
    .filter(Boolean)
    .slice(0, 4);
}

async function RelatedProducts({ id }: { id: string }) {
  const t = await getTranslations("Product");
  const related = await getProductRecommendations(id);

  if (!related.length) return null;

  return (
    <section aria-labelledby="related-title">
      <SectionHeading
        id="related-title"
        title={t("relatedTitle")}
        align="center"
        className="mb-8"
      />
      <ProductGrid products={related.slice(0, 4)} />
    </section>
  );
}

export default async function ProductPage(props: {
  params: Promise<{ locale: Locale; handle: string }>;
}) {
  const { locale, handle } = await props.params;
  setRequestLocale(locale);

  const t = await getTranslations("Product");
  const shop = await getTranslations("Shop");

  const product = await getProduct(handle);

  if (!product) notFound();

  // A coming-soon product is announced on the grids but has no page of its own.
  // `redirect` short-circuits before anything renders, which `notFound` cannot
  // do here: this route is not prerendered for those handles, so `params` is
  // runtime data and rendering the 404 boundary would read it outside a
  // `<Suspense>` — a 500 instead of a 404.
  if (product.comingSoon) redirect({ href: "/shop", locale });

  const reviews = await getProductReviews(product.handle);
  const highlights = extractHighlights(product.descriptionHtml);
  const isBestSeller = product.tags.includes("best-seller");

  const assurance = [
    { icon: LeafIcon, key: "materials" },
    { icon: TruckIcon, key: "shipping" },
    { icon: LockIcon, key: "payment" },
  ] as const;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.featuredImage.url,
    inLanguage: locale,
    offers: {
      "@type": "AggregateOffer",
      availability: product.availableForSale
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      priceCurrency: product.priceRange.minVariantPrice.currencyCode,
      highPrice: product.priceRange.maxVariantPrice.amount,
      lowPrice: product.priceRange.minVariantPrice.amount,
    },
    ...(product.rating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating.value,
            reviewCount: product.rating.count,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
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
              <BreadcrumbLink render={<Link href="/shop" />}>
                {shop("breadcrumbShop")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{product.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* min-w-0: a grid item defaults to min-width:auto, so it refuses
              to shrink below its content. The thumbnail strip (7 × 80 px plus
              gutters) was therefore forcing ~620 px on the whole page, and its
              overflow-x-auto did nothing — on mobile the entire page scrolled
              sideways. */}
          <div className="relative min-w-0">
            {isBestSeller ? (
              <Badge className="absolute top-3 left-3 z-10 bg-card text-terracotta shadow-soft">
                {t("bestSeller")}
              </Badge>
            ) : null}
            <Gallery images={product.images} title={product.title} />
          </div>

          <div className="flex flex-col gap-5">
            <div>
              <h1 className="text-balance">{product.title}</h1>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                {isBestSeller ? (
                  <span className="inline-flex items-center gap-1.5 rounded-4xl border border-terracotta/40 px-3 py-1 text-xs font-medium text-terracotta">
                    <HeartIcon className="size-3.5" aria-hidden="true" />
                    {t("parentsFavourite")}
                  </span>
                ) : null}
                {product.rating ? (
                  <RatingStars
                    value={product.rating.value}
                    count={product.rating.count}
                    size="md"
                    showValue
                  />
                ) : null}
              </div>
            </div>

            <Price
              amount={product.priceRange.minVariantPrice.amount}
              currencyCode={product.priceRange.minVariantPrice.currencyCode}
              compareAtAmount={
                product.compareAtPriceRange?.minVariantPrice.amount
              }
              className="font-display text-3xl font-semibold"
            />

            <div className="flex flex-col gap-1.5 text-sm">
              <p className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={
                    product.availableForSale
                      ? "size-2 rounded-full bg-success"
                      : "size-2 rounded-full bg-muted-foreground"
                  }
                />
                {product.availableForSale
                  ? t("inStock")
                  : product.comingSoon
                    ? t("comingSoon")
                    : t("outOfStock")}
              </p>
              {/* A delivery time on a product that cannot ship yet is a
                  promise we cannot keep. */}
              <p className="text-muted-foreground">
                {product.comingSoon
                  ? t("notOnSaleYet")
                  : t("deliveryEstimate")}
              </p>
            </div>

            <p className="text-pretty leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            {highlights.length ? (
              <ul className="flex flex-col gap-2">
                {highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2 text-sm"
                  >
                    <CheckIcon
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            <BuyBox product={product} />

            <ul className="mt-2 grid gap-4 border-t pt-5 sm:grid-cols-3">
              {assurance.map((item) => (
                <li key={item.key} className="flex items-start gap-2.5">
                  <item.icon
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium">
                      {t(`assurance.${item.key}.title`)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {t(`assurance.${item.key}.description`)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <section className="mt-16 rounded-2xl bg-secondary/40 p-6 sm:p-10">
          <ProductDetailsTabs
            descriptionHtml={product.descriptionHtml}
            dimensionsHtml={product.dimensionsHtml}
          />
        </section>

        <div className="mt-16">
          <Suspense fallback={<ProductGridSkeleton count={4} />}>
            <RelatedProducts id={product.id} />
          </Suspense>
        </div>

        <div className="mt-16">
          <ProductReviews reviews={reviews} rating={product.rating} />
        </div>
      </div>
    </>
  );
}
