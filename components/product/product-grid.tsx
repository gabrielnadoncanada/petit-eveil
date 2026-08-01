import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/lib/shopify/types";
import { cn } from "@/lib/utils";

export function ProductGrid({
  products,
  className,
  priorityCount = 0,
  sizes,
}: {
  products: Product[];
  className?: string;
  priorityCount?: number;
  sizes?: string;
}) {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4",
        className
      )}
    >
      {products.map((product, index) => (
        <li key={product.handle} className="flex">
          <ProductCard
            product={product}
            priority={index < priorityCount}
            sizes={sizes}
            className="w-full"
          />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({
  count = 8,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4",
        className
      )}
    >
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <div className="flex flex-col overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
            <div className="aspect-square animate-pulse bg-secondary/50" />
            <div className="flex flex-col gap-2 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded bg-secondary/50" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-secondary/50" />
              <div className="mt-2 h-9 w-full animate-pulse rounded-lg bg-secondary/50" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
