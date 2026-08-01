import type { Product } from "@/lib/shopify/types";

/**
 * Sidebar facets are driven by Shopify product tags using a `group:value`
 * convention (`age:18-24-mois`, `matiere:bois`, …). A merchant only has to tag
 * products consistently for the filters to light up — no metafield schema.
 */
/**
 * A facet holds Shopify tag values only — never a label. Values are data
 * identifiers shared by the three languages, which is what lets a visitor
 * switch language without losing the filters they applied; the labels live in
 * `Filters.groups.<id>.<value>` in `messages/`.
 */
export type FilterOption = {
  /** Shopify tag value — travels in the URL, never translated. */
  readonly value: string;
  /** Full key inside the `Filters` namespace. */
  readonly labelKey: string;
};

export type FilterGroup = {
  readonly id: string;
  readonly titleKey: string;
  readonly options: readonly FilterOption[];
};

export const FILTER_GROUPS = [
  {
    id: "categorie",
    titleKey: "groups.categorie.title",
    options: [
      { value: "vie-pratique", labelKey: "groups.categorie.vie-pratique" },
      { value: "sensoriel", labelKey: "groups.categorie.sensoriel" },
      { value: "motricite-fine", labelKey: "groups.categorie.motricite-fine" },
      { value: "jeux-eveil", labelKey: "groups.categorie.jeux-eveil" },
      { value: "livres-cartes", labelKey: "groups.categorie.livres-cartes" },
    ],
  },
  {
    id: "age",
    titleKey: "groups.age.title",
    options: [
      { value: "0-12-mois", labelKey: "groups.age.0-12-mois" },
      { value: "12-18-mois", labelKey: "groups.age.12-18-mois" },
      { value: "18-24-mois", labelKey: "groups.age.18-24-mois" },
      { value: "24-36-mois", labelKey: "groups.age.24-36-mois" },
      { value: "3-6-ans", labelKey: "groups.age.3-6-ans" },
    ],
  },
  {
    id: "matiere",
    titleKey: "groups.matiere.title",
    options: [
      { value: "bois", labelKey: "groups.matiere.bois" },
      { value: "silicone", labelKey: "groups.matiere.silicone" },
      { value: "tissu", labelKey: "groups.matiere.tissu" },
      { value: "metal", labelKey: "groups.matiere.metal" },
    ],
  },
  {
    id: "dev",
    titleKey: "groups.dev.title",
    options: [
      { value: "motricite-fine", labelKey: "groups.dev.motricite-fine" },
      { value: "autonomie", labelKey: "groups.dev.autonomie" },
      { value: "sensoriel", labelKey: "groups.dev.sensoriel" },
      { value: "concentration", labelKey: "groups.dev.concentration" },
      { value: "langage", labelKey: "groups.dev.langage" },
    ],
  },
] as const satisfies readonly FilterGroup[];

// Query parameter names are part of the URL contract and identical in every
// language, so they are English like any other identifier.
export const IN_STOCK_PARAM = "stock";
export const PRICE_MIN_PARAM = "price_min";
export const PRICE_MAX_PARAM = "price_max";

/** Price brackets shown in the sidebar. Amounts are market data, not copy. */
export const PRICE_BRACKETS: { id: string; min?: number; max?: number }[] = [
  { id: "under30", max: 30 },
  { id: "from30to60", min: 30, max: 60 },
  { id: "from60to100", min: 60, max: 100 },
  { id: "over100", min: 100 },
];

export type ActiveFilters = {
  groups: Record<string, string[]>;
  inStockOnly: boolean;
  priceMin?: number;
  priceMax?: number;
};

export function parseFilters(
  searchParams: Record<string, string | string[] | undefined>
): ActiveFilters {
  const groups: Record<string, string[]> = {};

  for (const group of FILTER_GROUPS) {
    const raw = searchParams[group.id];
    const values = (Array.isArray(raw) ? raw.join(",") : (raw ?? ""))
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    if (values.length) {
      groups[group.id] = values;
    }
  }

  const toNumber = (raw: string | string[] | undefined) => {
    const value = Number.parseFloat(Array.isArray(raw) ? raw[0]! : (raw ?? ""));
    return Number.isFinite(value) ? value : undefined;
  };

  return {
    groups,
    inStockOnly: searchParams[IN_STOCK_PARAM] === "1",
    priceMin: toNumber(searchParams[PRICE_MIN_PARAM]),
    priceMax: toNumber(searchParams[PRICE_MAX_PARAM]),
  };
}

export function countActiveFilters(filters: ActiveFilters) {
  const groupCount = Object.values(filters.groups).reduce(
    (total, values) => total + values.length,
    0
  );

  return (
    groupCount +
    (filters.inStockOnly ? 1 : 0) +
    (filters.priceMin !== undefined || filters.priceMax !== undefined ? 1 : 0)
  );
}

function productPrice(product: Product) {
  return Number.parseFloat(product.priceRange.minVariantPrice.amount);
}

export function applyFilters(products: Product[], filters: ActiveFilters) {
  return products.filter((product) => {
    if (filters.inStockOnly && !product.availableForSale) {
      return false;
    }

    const price = productPrice(product);
    if (filters.priceMin !== undefined && price < filters.priceMin) {
      return false;
    }
    if (filters.priceMax !== undefined && price > filters.priceMax) {
      return false;
    }

    // Within a facet the values are OR'd; across facets they are AND'd.
    return Object.entries(filters.groups).every(([groupId, values]) =>
      values.some((value) => product.tags.includes(`${groupId}:${value}`))
    );
  });
}

/** Number of products that each option would match, for the sidebar counts. */
export function facetCounts(products: Product[]) {
  const counts: Record<string, number> = {};

  for (const product of products) {
    for (const tag of product.tags) {
      counts[tag] = (counts[tag] ?? 0) + 1;
    }
  }

  return counts;
}
