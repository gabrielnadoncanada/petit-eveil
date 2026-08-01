import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { SearchResults } from "@/components/search/search-results";
import { Faq, faqEntries } from "@/components/sections/faq";
import {
  COLLECTION_TRUST_ITEMS,
  TrustBar,
} from "@/components/sections/trust-bar";
import { routing, type Locale } from "@/i18n/routing";
import { defaultSort, sorting } from "@/lib/constants";
import { GENERAL_FAQ_KEYS } from "@/lib/faq";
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
  const t = await getTranslations({ locale, namespace: "Shop" });

  return {
    title: t("metaTitle"),
    description: t("description"),
    alternates: alternates("/shop", locale),
  };
}

export default async function ShopPage(props: {
  params: Promise<{ locale: Locale }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  const t = await getTranslations("Shop");
  const faq = await getTranslations("Faq");

  const searchParams = (await props.searchParams) ?? {};
  const { sort, q: rawQuery } = searchParams;
  const searchValue = typeof rawQuery === "string" ? rawQuery : undefined;

  const { sortKey, reverse } =
    sorting.find((item) => item.slug === sort) ?? defaultSort;
  const products = await getProducts({ sortKey, reverse, query: searchValue });

  return (
    <>
      <div className="border-b bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h1 className="text-balance">
            {searchValue ? t("searchResultsTitle") : t("title")}
          </h1>
          <p className="mt-3 max-w-2xl text-pretty text-muted-foreground">
            {searchValue ? (
              <>
                {products.length === 0
                  ? t("searchNoMatch")
                  : t("searchMatchCount", { count: products.length })}
                <span className="font-medium text-foreground">
                  {t("searchQuoted", { query: searchValue })}
                </span>
              </>
            ) : (
              t("description")
            )}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <SearchResults products={products} searchParams={searchParams} />

        <TrustBar
          items={COLLECTION_TRUST_ITEMS}
          variant="card"
          className="mt-16"
        />

        <section className="mt-16" aria-labelledby="search-faq-title">
          <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-12">
            <h2 id="search-faq-title" className="text-balance">
              {t("faqTitle")}
            </h2>
            <Faq entries={faqEntries(faq, "entries", GENERAL_FAQ_KEYS)} />
          </div>
        </section>
      </div>
    </>
  );
}
