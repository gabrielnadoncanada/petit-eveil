import { LeafIcon } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";

import { SearchResults } from "@/components/search/search-results";
import { Faq, faqEntries } from "@/components/sections/faq";
import {
  COLLECTION_TRUST_ITEMS,
  TrustBar,
} from "@/components/sections/trust-bar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { defaultSort, sorting } from "@/lib/constants";
import { GENERAL_FAQ_KEYS } from "@/lib/faq";
import { alternates } from "@/lib/metadata";
import {
  getCollection,
  getCollectionProducts,
  getCollectionHandles,
} from "@/lib/shopify";

/** Pre-renders every collection in every language — see the product route. */
export async function generateStaticParams() {
  const handles = await getCollectionHandles();

  return routing.locales.flatMap((locale) =>
    handles.map((collection) => ({ locale, collection }))
  );
}

export async function generateMetadata(props: {
  params: Promise<{ locale: Locale; collection: string }>;
}): Promise<Metadata> {
  const { locale, collection: handle } = await props.params;
  const t = await getTranslations({ locale, namespace: "Shop" });
  const collection = await getCollection(handle);

  if (!collection) return notFound();

  return {
    title: collection.seo?.title || collection.title,
    description:
      collection.seo?.description ||
      collection.description ||
      t("collectionFallbackDescription"),
    alternates: alternates(
      { pathname: "/shop/[collection]", params: { collection: handle } },
      locale
    ),
  };
}

export default async function CollectionPage(props: {
  params: Promise<{ locale: Locale; collection: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, collection: handle } = await props.params;
  setRequestLocale(locale);

  const t = await getTranslations("Shop");
  const faq = await getTranslations("Faq");

  const searchParams = (await props.searchParams) ?? {};
  const { sort } = searchParams;

  const collection = await getCollection(handle);

  if (!collection) return notFound();

  const { sortKey, reverse } =
    sorting.find((item) => item.slug === sort) ?? defaultSort;
  const products = await getCollectionProducts({
    collection: handle,
    sortKey,
    reverse,
  });

  return (
    <>
      <div className="relative overflow-hidden border-b bg-secondary/40">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <h1 className="text-balance">{collection.title}</h1>
            {collection.description ? (
              <p className="mt-4 max-w-lg text-pretty leading-relaxed text-muted-foreground">
                {collection.description}
              </p>
            ) : null}
            <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
              <LeafIcon
                className="size-4 text-primary"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              {t("collectionTagline")}
            </p>
          </div>

          <div className="relative hidden aspect-16/9 overflow-hidden rounded-2xl lg:block">
            <Image
              src={
                collection.image?.url ??
                products[0]?.featuredImage.url ??
                "/demo/arc-en-ciel-bois-1-master.webp"
              }
              alt=""
              fill
              priority
              sizes="50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />}>
                {t("breadcrumbHome")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/shop" />}>
                {t("breadcrumbShop")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{collection.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="mt-8">
          <SearchResults products={products} searchParams={searchParams} />
        </div>

        <TrustBar
          items={COLLECTION_TRUST_ITEMS}
          variant="card"
          className="mt-16"
        />

        <section className="mt-16" aria-labelledby="collection-faq-title">
          <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-12">
            <h2 id="collection-faq-title" className="text-balance">
              {t("faqTitle")}
            </h2>
            <Faq entries={faqEntries(faq, "entries", GENERAL_FAQ_KEYS)} />
          </div>
        </section>
      </div>
    </>
  );
}
