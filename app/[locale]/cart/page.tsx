import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { CartDetails } from "@/components/cart/cart-details";
import { ProductGrid } from "@/components/product/product-grid";
import { SectionHeading } from "@/components/section-heading";
import { TrustBar } from "@/components/sections/trust-bar";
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
  const t = await getTranslations({ locale, namespace: "Cart" });

  return {
    title: t("metaTitle"),
    description: t("intro"),
    alternates: alternates("/cart", locale),
    // A cart is per-visitor; there is nothing here for a crawler to index.
    robots: { index: false, follow: true },
  };
}

export default async function CartPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Cart");
  const suggestions = await getProducts({ sortKey: "BEST_SELLING" });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-balance">{t("title")}</h1>
      <p className="mt-3 max-w-lg text-pretty text-muted-foreground">
        {t("intro")}
      </p>

      <CartDetails className="mt-8" />

      {suggestions.length ? (
        <section className="mt-16" aria-labelledby="cart-suggestions-title">
          <SectionHeading
            id="cart-suggestions-title"
            title={t("suggestionsTitle")}
            align="center"
            className="mb-8"
          />
          <ProductGrid
            products={suggestions.slice(0, 4)}
            className="lg:grid-cols-4"
          />
        </section>
      ) : null}

      <TrustBar variant="card" className="mt-16" />
    </div>
  );
}
