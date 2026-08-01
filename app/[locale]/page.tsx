import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import {
  ProductGrid,
  ProductGridSkeleton,
} from "@/components/product/product-grid";
import { SectionHeading } from "@/components/section-heading";
import { CategoryCards } from "@/components/sections/category-cards";
import { Hero } from "@/components/sections/hero";
import { InspirationStrip } from "@/components/sections/inspiration-strip";
import { NewsletterSection } from "@/components/sections/newsletter-section";
import { Testimonials } from "@/components/sections/testimonials";
import { ValueProps } from "@/components/sections/value-props";
import { routing, type Locale } from "@/i18n/routing";
import { alternates } from "@/lib/metadata";
import { getProducts } from "@/lib/shopify";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });
  const site = await getTranslations({ locale, namespace: "Site" });

  return {
    title: `${site("name")} — ${t("metaTitle")}`,
    description: site("description"),
    alternates: alternates("/", locale),
  };
}

async function BestSellers() {
  const products = await getProducts({ sortKey: "BEST_SELLING" });

  if (!products.length) {
    return null;
  }

  return (
    <ProductGrid
      products={products.slice(0, 6)}
      priorityCount={6}
      className="xl:grid-cols-6"
      sizes="(min-width: 1280px) 190px, (min-width: 768px) 30vw, 45vw"
    />
  );
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Home");

  return (
    <>
      <Hero />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CategoryCards />
      </section>

      <section
        className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8"
        aria-labelledby="best-sellers-title"
      >
        <SectionHeading
          id="best-sellers-title"
          title={t("bestSellersTitle")}
          href={{ pathname: "/shop", query: { sort: "trending-desc" } }}
          linkLabel={t("bestSellersLink")}
          className="mb-8"
        />
        <Suspense
          fallback={
            <ProductGridSkeleton count={6} className="xl:grid-cols-6" />
          }
        >
          <BestSellers />
        </Suspense>
      </section>

      <ValueProps />

      <section
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
        aria-labelledby="testimonials-title"
      >
        <h2 id="testimonials-title" className="text-center">
          {t("testimonialsTitle")}
        </h2>
        <Testimonials className="mt-10" />
      </section>

      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <NewsletterSection />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
        <InspirationStrip />
      </div>
    </>
  );
}
