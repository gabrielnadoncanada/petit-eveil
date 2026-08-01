/**
 * `key` names the label in the `Sorting` namespace; `slug` is the value that
 * travels in the `?sort=` query parameter and is the same in every language, so
 * switching locale keeps the chosen order.
 */
export type SortFilterItem = {
  key: "relevance" | "bestSelling" | "newest" | "priceAsc" | "priceDesc";
  slug: string | null;
  sortKey: "RELEVANCE" | "BEST_SELLING" | "CREATED_AT" | "PRICE";
  reverse: boolean;
};

export const defaultSort: SortFilterItem = {
  key: "relevance",
  slug: null,
  sortKey: "RELEVANCE",
  reverse: false,
};

export const sorting: SortFilterItem[] = [
  defaultSort,
  {
    key: "bestSelling",
    slug: "trending-desc",
    sortKey: "BEST_SELLING",
    reverse: false,
  },
  {
    key: "newest",
    slug: "latest-desc",
    sortKey: "CREATED_AT",
    reverse: true,
  },
  {
    key: "priceAsc",
    slug: "price-asc",
    sortKey: "PRICE",
    reverse: false,
  },
  {
    key: "priceDesc",
    slug: "price-desc",
    sortKey: "PRICE",
    reverse: true,
  },
];

export const TAGS = {
  collections: "collections",
  products: "products",
  cart: "cart",
};

export const HIDDEN_PRODUCT_TAG = "nextjs-frontend-hidden";
export const DEFAULT_OPTION = "Default Title";
export const SHOPIFY_GRAPHQL_API_ENDPOINT = "/api/2023-01/graphql.json";
