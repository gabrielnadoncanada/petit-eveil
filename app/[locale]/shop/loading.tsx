import { ProductGridSkeleton } from "@/components/product/product-grid";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[16rem_1fr] lg:gap-10">
        <div className="hidden h-96 animate-pulse rounded-xl bg-secondary/50 lg:block" />
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}
