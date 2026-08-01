import { getLocale, getTranslations } from "next-intl/server";
import { revalidateTag } from "next/cache";
import { cookies, headers } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { defaultLocale, type Locale } from "@/i18n/routing";
import {
  HIDDEN_PRODUCT_TAG,
  SHOPIFY_GRAPHQL_API_ENDPOINT,
  TAGS,
} from "@/lib/constants";
import { SHOP_COUNTRY } from "@/lib/market";
import {
  demoAddToCart,
  demoCreateCart,
  demoGetCart,
  demoRemoveFromCart,
  demoUpdateCart,
} from "@/lib/demo/cart";
import {
  demoCollectionHandles,
  demoCollectionProducts,
  demoCollections,
  demoProduct,
  demoProductHandles,
  demoProducts,
  demoReviews,
} from "@/lib/demo/catalog";
import { isShopifyError } from "@/lib/type-guards";
import { ensureStartsWith } from "@/lib/utils";

import {
  addToCartMutation,
  createCartMutation,
  editCartItemsMutation,
  removeFromCartMutation,
} from "./mutations/cart";
import {
  customerAccessTokenCreateMutation,
  customerCreateMutation,
  customerRecoverMutation,
} from "./mutations/customer";
import { getCartQuery } from "./queries/cart";
import { getCustomerQuery } from "./queries/customer";
import {
  getCollectionProductsQuery,
  getCollectionQuery,
  getCollectionsQuery,
} from "./queries/collection";
import { getMenuQuery } from "./queries/menu";
import { getPageQuery, getPagesQuery } from "./queries/page";
import {
  getProductQuery,
  getProductRecommendationsQuery,
  getProductsQuery,
} from "./queries/product";
import type {
  Cart,
  Collection,
  Connection,
  Customer,
  CustomerAccessToken,
  CustomerUserError,
  Image,
  Menu,
  Order,
  Page,
  Product,
  ProductReview,
  Rating,
  ShopifyAddToCartOperation,
  ShopifyCart,
  ShopifyCartOperation,
  ShopifyCollection,
  ShopifyCollectionOperation,
  ShopifyCollectionProductsOperation,
  ShopifyCollectionsOperation,
  ShopifyCreateCartOperation,
  ShopifyCustomerAccessTokenCreateOperation,
  ShopifyCustomerCreateOperation,
  ShopifyCustomerOperation,
  ShopifyCustomerRecoverOperation,
  ShopifyMenuOperation,
  ShopifyPageOperation,
  ShopifyPagesOperation,
  ShopifyProduct,
  ShopifyProductOperation,
  ShopifyProductRecommendationsOperation,
  ShopifyProductsOperation,
  ShopifyRemoveFromCartOperation,
  ShopifyUpdateCartOperation,
} from "./types";

const domain = process.env.SHOPIFY_STORE_DOMAIN
  ? ensureStartsWith(process.env.SHOPIFY_STORE_DOMAIN, "https://")
  : "";
const endpoint = domain ? `${domain}${SHOPIFY_GRAPHQL_API_ENDPOINT}` : "";
const key = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN ?? "";

/**
 * With no store configured the whole data layer falls back to the local demo
 * catalogue, so the storefront stays browsable before Shopify is connected.
 */
export const isShopifyConfigured = Boolean(endpoint && key);

const DAY_IN_SECONDS = 60 * 60 * 24;

/**
 * Shopify expects a `LanguageCode` enum (`FR`), not a BCP 47 tag.
 */
const SHOPIFY_LANGUAGES: Record<Locale, string> = {
  en: "EN",
  fr: "FR",
  es: "ES",
};

/**
 * Adds `@inContext(language: …, country: …)` to a Storefront operation so the
 * store answers in the shopper's language.
 *
 * Translating the catalogue is Shopify's job (Translate & Adapt), not ours:
 * this directive is the only seam through which product titles, descriptions
 * and collection copy arrive translated. The country is fixed because the
 * market does not follow the language — see `lib/market.ts`.
 */
function inContext(query: string, locale: Locale) {
  const directive = ` @inContext(language: ${SHOPIFY_LANGUAGES[locale]}, country: ${SHOP_COUNTRY}) `;

  return query.replace(
    /^(\s*(?:query|mutation)\s+\w+\s*(?:\([^)]*\))?)/,
    (match) => `${match}${directive}`
  );
}

/**
 * The active locale, or the default one when there is no request context —
 * the sitemap and revalidation webhook both call the data layer outside one.
 */
async function dataLocale(): Promise<Locale> {
  try {
    return (await getLocale()) as Locale;
  } catch {
    return defaultLocale;
  }
}

type ExtractVariables<T> = T extends { variables: object }
  ? T["variables"]
  : never;

export async function shopifyFetch<T>({
  headers: requestHeaders,
  query,
  variables,
  tags,
  revalidate,
  localized = false,
}: {
  headers?: HeadersInit;
  query: string;
  variables?: ExtractVariables<T>;
  tags?: string[];
  revalidate?: number | false;
  /** Ask Shopify for the shopper's language. Catalogue reads should. */
  localized?: boolean;
}): Promise<{ status: number; body: T } | never> {
  try {
    if (!endpoint) {
      throw new Error("SHOPIFY_STORE_DOMAIN environment variable is not set");
    }

    const locale = localized ? await dataLocale() : undefined;
    const document = locale ? inContext(query, locale) : query;

    const result = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": key,
        ...requestHeaders,
      },
      body: JSON.stringify({
        ...(document && { query: document }),
        ...(variables && { variables }),
      }),
      ...(revalidate === false
        ? { cache: "no-store" as const }
        : { next: { revalidate: revalidate ?? DAY_IN_SECONDS, tags } }),
    });

    const body = await result.json();

    if (body.errors) {
      throw body.errors[0];
    }

    return {
      status: result.status,
      body,
    };
  } catch (e) {
    if (isShopifyError(e)) {
      throw {
        cause: e.cause?.toString() || "unknown",
        status: e.status || 500,
        message: e.message,
        query,
      };
    }

    throw {
      error: e,
      query,
    };
  }
}

const removeEdgesAndNodes = <T>(array: Connection<T>): T[] => {
  return array.edges.map((edge) => edge?.node);
};

const reshapeCart = (cart: ShopifyCart): Cart => {
  if (!cart.cost?.totalTaxAmount) {
    cart.cost.totalTaxAmount = {
      amount: "0.0",
      currencyCode: cart.cost.totalAmount.currencyCode,
    };
  }

  return {
    ...cart,
    lines: removeEdgesAndNodes(cart.lines),
  };
};

const reshapeCollection = (
  collection: ShopifyCollection
): Collection | undefined => {
  if (!collection) {
    return undefined;
  }

  return {
    ...collection,
    path: `/shop/${collection.handle}`,
  };
};

const reshapeCollections = (collections: ShopifyCollection[]) => {
  const reshapedCollections = [];

  for (const collection of collections) {
    if (collection) {
      const reshapedCollection = reshapeCollection(collection);

      if (reshapedCollection) {
        reshapedCollections.push(reshapedCollection);
      }
    }
  }

  return reshapedCollections;
};

const reshapeImages = (images: Connection<Image>, productTitle: string) => {
  const flattened = removeEdgesAndNodes(images);

  return flattened.map((image) => {
    const filename = image.url.match(/.*\/(.*)\..*/)?.[1];
    return {
      ...image,
      altText: image.altText || `${productTitle} - ${filename}`,
    };
  });
};

/** Reads the `reviews.rating` metafields, tolerating shops that lack them. */
const reshapeRating = (product: ShopifyProduct): Rating | undefined => {
  const read = (metafieldKey: string) =>
    product.metafields?.find((metafield) => metafield?.key === metafieldKey)
      ?.value;

  const rawValue = read("rating");
  const rawCount = read("rating_count");

  if (!rawValue) {
    return undefined;
  }

  // Shopify stores `rating` as a JSON object: {"value":"4.8","scale_min":"1",…}
  let value = Number.parseFloat(rawValue);
  if (Number.isNaN(value)) {
    try {
      value = Number.parseFloat(JSON.parse(rawValue).value);
    } catch {
      return undefined;
    }
  }

  if (!Number.isFinite(value)) {
    return undefined;
  }

  return { value, count: Number.parseInt(rawCount ?? "0", 10) || 0 };
};

const reshapeProduct = (
  product: ShopifyProduct,
  filterHiddenProducts: boolean = true
) => {
  if (
    !product ||
    (filterHiddenProducts && product.tags.includes(HIDDEN_PRODUCT_TAG))
  ) {
    return undefined;
  }

  const { images, variants, ...rest } = product;

  return {
    ...rest,
    images: reshapeImages(images, product.title),
    variants: removeEdgesAndNodes(variants),
    rating: reshapeRating(product),
  };
};

const reshapeProducts = (products: ShopifyProduct[]) => {
  const reshapedProducts = [];

  for (const product of products) {
    if (product) {
      const reshapedProduct = reshapeProduct(product);

      if (reshapedProduct) {
        reshapedProducts.push(reshapedProduct);
      }
    }
  }

  return reshapedProducts;
};

export async function createCart(): Promise<Cart> {
  if (!isShopifyConfigured) {
    return demoCreateCart();
  }

  const res = await shopifyFetch<ShopifyCreateCartOperation>({
    query: createCartMutation,
    revalidate: false,
  });

  return reshapeCart(res.body.data.cartCreate.cart);
}

export async function addToCart(
  lines: { merchandiseId: string; quantity: number }[]
): Promise<Cart> {
  if (!isShopifyConfigured) {
    return demoAddToCart(lines);
  }

  const cartId = (await cookies()).get("cartId")?.value;

  if (!cartId) {
    throw new Error("Aucun panier Shopify actif.");
  }
  const res = await shopifyFetch<ShopifyAddToCartOperation>({
    query: addToCartMutation,
    variables: {
      cartId,
      lines,
    },
    revalidate: false,
  });

  return reshapeCart(res.body.data.cartLinesAdd.cart);
}

export async function removeFromCart(lineIds: string[]): Promise<Cart> {
  if (!isShopifyConfigured) {
    return demoRemoveFromCart(lineIds);
  }

  const cartId = (await cookies()).get("cartId")?.value;

  if (!cartId) {
    throw new Error("Aucun panier Shopify actif.");
  }
  const res = await shopifyFetch<ShopifyRemoveFromCartOperation>({
    query: removeFromCartMutation,
    variables: {
      cartId,
      lineIds,
    },
    revalidate: false,
  });

  return reshapeCart(res.body.data.cartLinesRemove.cart);
}

export async function updateCart(
  lines: { id: string; merchandiseId: string; quantity: number }[]
): Promise<Cart> {
  if (!isShopifyConfigured) {
    return demoUpdateCart(lines);
  }

  const cartId = (await cookies()).get("cartId")?.value;

  if (!cartId) {
    throw new Error("Aucun panier Shopify actif.");
  }
  const res = await shopifyFetch<ShopifyUpdateCartOperation>({
    query: editCartItemsMutation,
    variables: {
      cartId,
      lines,
    },
    revalidate: false,
  });

  return reshapeCart(res.body.data.cartLinesUpdate.cart);
}

export async function getCart(): Promise<Cart | undefined> {
  if (!isShopifyConfigured) {
    return demoGetCart();
  }

  const cartId = (await cookies()).get("cartId")?.value;

  if (!cartId) {
    return undefined;
  }

  const res = await shopifyFetch<ShopifyCartOperation>({
    query: getCartQuery,
    variables: { cartId },
    revalidate: false,
  });

  // Old carts become `null` once you check out.
  if (!res.body.data.cart) {
    return undefined;
  }

  return reshapeCart(res.body.data.cart);
}

export async function getCollection(
  handle: string
): Promise<Collection | undefined> {
  if (!isShopifyConfigured) {
    return (await demoCollections()).find(
      (collection) => collection.handle === handle
    );
  }

  const res = await shopifyFetch<ShopifyCollectionOperation>({
    query: getCollectionQuery,
    localized: true,
    variables: {
      handle,
    },
    tags: [TAGS.collections],
  });

  return reshapeCollection(res.body.data.collection);
}

/** Sorts a product list the way the Shopify `sortKey`/`reverse` pair would. */
function sortDemoProducts(
  products: Product[],
  sortKey?: string,
  reverse?: boolean
) {
  const sorted = [...products];

  if (sortKey === "PRICE") {
    sorted.sort(
      (a, b) =>
        Number.parseFloat(a.priceRange.minVariantPrice.amount) -
        Number.parseFloat(b.priceRange.minVariantPrice.amount)
    );
  } else if (sortKey === "CREATED_AT" || sortKey === "CREATED") {
    sorted.sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
  } else if (sortKey === "BEST_SELLING") {
    sorted.sort((a, b) => (b.rating?.count ?? 0) - (a.rating?.count ?? 0));
    return sorted;
  }

  return reverse ? sorted.reverse() : sorted;
}

export async function getCollectionProducts({
  collection,
  reverse,
  sortKey,
}: {
  collection: string;
  reverse?: boolean;
  sortKey?: string;
}): Promise<Product[]> {
  if (!isShopifyConfigured) {
    return sortDemoProducts(
      await demoCollectionProducts(collection),
      sortKey,
      reverse
    );
  }

  const res = await shopifyFetch<ShopifyCollectionProductsOperation>({
    query: getCollectionProductsQuery,
    localized: true,
    variables: {
      handle: collection,
      reverse,
      sortKey: sortKey === "CREATED_AT" ? "CREATED" : sortKey,
    },
    tags: [TAGS.collections, TAGS.products],
  });

  if (!res.body.data.collection) {
    console.log(`No collection found for \`${collection}\``);
    return [];
  }

  return reshapeProducts(
    removeEdgesAndNodes(res.body.data.collection.products)
  );
}

/**
 * A pseudo-collection standing for the whole catalogue. It is not a Shopify
 * collection, so its title has to be translated here rather than by the store.
 */
async function allProductsCollection(): Promise<Collection> {
  const t = await getTranslations("Shop");

  return {
    handle: "",
    title: t("title"),
    description: t("description"),
    seo: { title: t("title"), description: t("description") },
    path: "/shop",
    updatedAt: new Date(0).toISOString(),
  };
}

export async function getCollections(): Promise<Collection[]> {
  if (!isShopifyConfigured) {
    return [await allProductsCollection(), ...(await demoCollections())];
  }

  const res = await shopifyFetch<ShopifyCollectionsOperation>({
    query: getCollectionsQuery,
    localized: true,
    tags: [TAGS.collections],
  });
  const shopifyCollections = removeEdgesAndNodes(res.body?.data?.collections);

  return [
    await allProductsCollection(),
    // Collections whose handle starts with `hidden-` stay out of the nav.
    ...reshapeCollections(shopifyCollections).filter(
      (collection) => !collection.handle.startsWith("hidden")
    ),
  ];
}

/**
 * Returns the store's own menu, or an empty array. The local fallback menu is
 * *not* returned from here: its labels are message keys, and resolving them is
 * the navbar's job, not the data layer's.
 */
export async function getMenu(handle: string): Promise<Menu[]> {
  if (!isShopifyConfigured) {
    return [];
  }

  const res = await shopifyFetch<ShopifyMenuOperation>({
    query: getMenuQuery,
    localized: true,
    variables: {
      handle,
    },
    tags: [TAGS.collections],
  });

  return (
    res.body?.data?.menu?.items.map((item: { title: string; url: string }) => ({
      title: item.title,
      path: item.url
        .replace(domain, "")
        .replace("/collections", "/search")
        .replace("/pages", ""),
    })) || []
  );
}

export async function getPage(handle: string): Promise<Page | undefined> {
  if (!isShopifyConfigured) {
    return undefined;
  }

  const res = await shopifyFetch<ShopifyPageOperation>({
    query: getPageQuery,
    localized: true,
    variables: { handle },
    tags: [TAGS.collections],
  });

  return res.body.data.pageByHandle;
}

export async function getPages(): Promise<Page[]> {
  if (!isShopifyConfigured) {
    return [];
  }

  const res = await shopifyFetch<ShopifyPagesOperation>({
    query: getPagesQuery,
    localized: true,
    tags: [TAGS.collections],
  });

  return removeEdgesAndNodes(res.body.data.pages);
}

/**
 * Customer accounts live entirely in Shopify — there is no local equivalent, so
 * these two functions are the only ones that cannot fall back to demo data.
 * Callers must branch on `isShopifyConfigured` first.
 */
export async function createCustomer(input: {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  acceptsMarketing?: boolean;
}): Promise<{ created: boolean; errors: CustomerUserError[] }> {
  const res = await shopifyFetch<ShopifyCustomerCreateOperation>({
    query: customerCreateMutation,
    variables: { input },
    revalidate: false,
  });

  const payload = res.body.data.customerCreate;

  return {
    created: Boolean(payload.customer),
    errors: payload.customerUserErrors,
  };
}

export async function createCustomerAccessToken(input: {
  email: string;
  password: string;
}): Promise<{
  token?: CustomerAccessToken;
  errors: CustomerUserError[];
}> {
  const res = await shopifyFetch<ShopifyCustomerAccessTokenCreateOperation>({
    query: customerAccessTokenCreateMutation,
    variables: { input },
    revalidate: false,
  });

  const payload = res.body.data.customerAccessTokenCreate;

  return {
    token: payload.customerAccessToken ?? undefined,
    errors: payload.customerUserErrors,
  };
}

/**
 * Reads the signed-in customer from an access token. Returns `undefined` when
 * the token has expired or been revoked, which the caller treats as signed out.
 */
export async function getCustomer(
  customerAccessToken: string
): Promise<Customer | undefined> {
  const res = await shopifyFetch<ShopifyCustomerOperation>({
    query: getCustomerQuery,
    variables: { customerAccessToken },
    revalidate: false,
  });

  const customer = res.body.data.customer;
  if (!customer) return undefined;

  const { orders, ...rest } = customer;

  return {
    ...rest,
    orders: removeEdgesAndNodes(orders).map((order): Order => {
      const { lineItems, totalPriceV2, ...orderRest } = order;

      return {
        ...orderRest,
        totalPrice: totalPriceV2,
        lineItems: removeEdgesAndNodes(lineItems),
      };
    }),
  };
}

export async function recoverCustomer(
  email: string
): Promise<{ errors: CustomerUserError[] }> {
  const res = await shopifyFetch<ShopifyCustomerRecoverOperation>({
    query: customerRecoverMutation,
    variables: { email },
    revalidate: false,
  });

  return { errors: res.body.data.customerRecover.customerUserErrors };
}

export async function getProduct(handle: string): Promise<Product | undefined> {
  if (!isShopifyConfigured) {
    return demoProduct(handle);
  }

  const res = await shopifyFetch<ShopifyProductOperation>({
    query: getProductQuery,
    localized: true,
    variables: {
      handle,
    },
    tags: [TAGS.products],
  });

  return reshapeProduct(res.body.data.product, false);
}

export async function getProductRecommendations(
  productId: string
): Promise<Product[]> {
  if (!isShopifyConfigured) {
    return (await demoProducts())
      .filter((product) => product.id !== productId)
      .slice(
      0,
      4
    );
  }

  const res = await shopifyFetch<ShopifyProductRecommendationsOperation>({
    query: getProductRecommendationsQuery,
    localized: true,
    variables: {
      productId,
    },
    tags: [TAGS.products],
  });

  return reshapeProducts(res.body.data.productRecommendations);
}

export async function getProducts({
  query,
  reverse,
  sortKey,
}: {
  query?: string;
  reverse?: boolean;
  sortKey?: string;
}): Promise<Product[]> {
  if (!isShopifyConfigured) {
    const products = await demoProducts();
    const needle = query?.trim().toLowerCase();
    const matches = needle
      ? products.filter((product) =>
          `${product.title} ${product.description} ${product.tags.join(" ")}`
            .toLowerCase()
            .includes(needle)
        )
      : products;

    return sortDemoProducts(matches, sortKey, reverse);
  }

  const res = await shopifyFetch<ShopifyProductsOperation>({
    query: getProductsQuery,
    localized: true,
    variables: {
      query,
      reverse,
      sortKey,
    },
    tags: [TAGS.products],
  });

  return reshapeProducts(removeEdgesAndNodes(res.body.data.products));
}

/**
 * Individual reviews are not exposed by the Storefront API — a shop needs a
 * reviews app for that. Until one is wired in, only the demo catalogue returns
 * review bodies; a configured store shows the aggregate rating alone.
 */
/**
 * Handles for `generateStaticParams`. Deliberately unlocalised: it runs at
 * build time, where there is no request and therefore no active locale, and a
 * handle is the same in every language anyway.
 */
export async function getProductHandles(): Promise<string[]> {
  if (!isShopifyConfigured) {
    return demoProductHandles();
  }

  const res = await shopifyFetch<ShopifyProductsOperation>({
    query: getProductsQuery,
    tags: [TAGS.products],
  });

  return removeEdgesAndNodes(res.body.data.products).map(
    (product) => product.handle
  );
}

export async function getCollectionHandles(): Promise<string[]> {
  if (!isShopifyConfigured) {
    return demoCollectionHandles();
  }

  const res = await shopifyFetch<ShopifyCollectionsOperation>({
    query: getCollectionsQuery,
    tags: [TAGS.collections],
  });

  return removeEdgesAndNodes(res.body?.data?.collections)
    .filter((collection) => !collection.handle.startsWith("hidden"))
    .map((collection) => collection.handle);
}

export async function getProductReviews(
  handle: string
): Promise<ProductReview[]> {
  if (!isShopifyConfigured) {
    return demoReviews(handle);
  }

  return [];
}

// Called from `app/api/revalidate/route.ts` so providers control revalidation.
export async function revalidate(req: NextRequest): Promise<NextResponse> {
  // Always respond 200 to Shopify, otherwise it keeps retrying the webhook.
  const collectionWebhooks = [
    "collections/create",
    "collections/delete",
    "collections/update",
  ];
  const productWebhooks = [
    "products/create",
    "products/delete",
    "products/update",
  ];
  const topic = (await headers()).get("x-shopify-topic") || "unknown";
  const secret = req.nextUrl.searchParams.get("secret");
  const isCollectionUpdate = collectionWebhooks.includes(topic);
  const isProductUpdate = productWebhooks.includes(topic);

  if (!secret || secret !== process.env.SHOPIFY_REVALIDATION_SECRET) {
    console.error("Invalid revalidation secret.");
    return NextResponse.json({ status: 401 });
  }

  if (!isCollectionUpdate && !isProductUpdate) {
    return NextResponse.json({ status: 200 });
  }

  if (isCollectionUpdate) {
    revalidateTag(TAGS.collections, { expire: 0 });
  }

  if (isProductUpdate) {
    revalidateTag(TAGS.products, { expire: 0 });
  }

  return NextResponse.json({ status: 200, revalidated: true, now: Date.now() });
}
