import { SearchXIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { ProductGrid } from "@/components/product/product-grid";
import { ActiveFilters } from "@/components/search/active-filters";
import { FilterPanel } from "@/components/search/filter-panel";
import { FilterSheet } from "@/components/search/filter-sheet";
import { SortSelect } from "@/components/search/sort-select";
import { Button } from "@/components/ui/button";
import {
  applyFilters,
  facetCounts,
  parseFilters,
  type ActiveFilters as ActiveFiltersType,
} from "@/lib/filters";
import type { Product } from "@/lib/shopify/types";

function EmptyState({ filters }: { filters: ActiveFiltersType }) {
  const t = useTranslations("Shop");
  const filterLabels = useTranslations("Filters");

  const hasFilters =
    Object.keys(filters.groups).length > 0 ||
    filters.inStockOnly ||
    filters.priceMin !== undefined ||
    filters.priceMax !== undefined;

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed py-20 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-secondary">
        <SearchXIcon className="size-6 text-primary" aria-hidden="true" />
      </span>
      <div>
        <p className="font-display text-lg">{t("emptyTitle")}</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {hasFilters ? t("emptyWithFilters") : t("emptyWithoutFilters")}
        </p>
      </div>
      <Button variant="outline" render={<a href="?" />}>
        {filterLabels("reset")}
      </Button>
    </div>
  );
}

/**
 * Shared layout for `/shop` and `/shop/[collection]`: sidebar facets on the
 * left, toolbar and grid on the right.
 */
export function SearchResults({
  products,
  searchParams,
}: {
  products: Product[];
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const t = useTranslations("Shop");

  const filters = parseFilters(searchParams);
  const counts = facetCounts(products);
  const inStockCount = products.filter(
    (product) => product.availableForSale
  ).length;
  const visible = applyFilters(products, filters);

  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_1fr] lg:gap-10">
      <aside className="hidden lg:block">
        <div className="sticky top-28 rounded-xl bg-card p-5 ring-1 ring-foreground/8">
          <FilterPanel
            filters={filters}
            counts={counts}
            inStockCount={inStockCount}
          />
        </div>
      </aside>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <FilterSheet
              filters={filters}
              counts={counts}
              inStockCount={inStockCount}
            />
            <p className="text-sm text-muted-foreground tabular-nums">
              {t("resultsCount", { count: visible.length })}
            </p>
            <ActiveFilters filters={filters} />
          </div>

          <SortSelect />
        </div>

        <div className="mt-6">
          {visible.length ? (
            <ProductGrid
              products={visible}
              priorityCount={4}
              className="lg:grid-cols-3 xl:grid-cols-4"
            />
          ) : (
            <EmptyState filters={filters} />
          )}
        </div>
      </div>
    </div>
  );
}
