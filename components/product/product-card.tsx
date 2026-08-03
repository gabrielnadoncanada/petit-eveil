import { HeartIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";

import { Price } from "@/components/price";
import { QuickAddButton } from "@/components/product/quick-add-button";
import { RatingStars } from "@/components/rating-stars";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/lib/shopify/types";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  priority = false,
  className,
  sizes = "(min-width: 1280px) 240px, (min-width: 768px) 30vw, 45vw",
}: {
  product: Product;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  const t = useTranslations("Product");

  const isOnSale =
    product.compareAtPriceRange &&
    Number.parseFloat(product.compareAtPriceRange.minVariantPrice.amount) >
      Number.parseFloat(product.priceRange.minVariantPrice.amount);
  const isNew = product.tags.includes("nouveaute");

  const href = {
    pathname: "/product/[handle]",
    params: { handle: product.handle },
  } as const;

  // A coming-soon product has no page — its route 404s — so the card must not
  // link anywhere.
  const hasPage = !product.comingSoon;

  const image = (
    <div className="relative aspect-square">
      <Image
        src={product.featuredImage.url}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-500 group-hover/product:scale-[1.04]"
      />
    </div>
  );

  return (
    <Card
      className={cn(
        "group/product gap-0 py-0 ring-foreground/8 transition-shadow hover:shadow-medium",
        className
      )}
    >
      <div className="relative">
        {hasPage ? (
          <Link
            href={href}
            className="block overflow-hidden rounded-t-xl bg-secondary/30"
            tabIndex={-1}
            aria-hidden="true"
          >
            {image}
          </Link>
        ) : (
          <div className="overflow-hidden rounded-t-xl bg-secondary/30">
            {image}
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5">
          <div className="flex flex-col gap-1.5">
            {isOnSale ? (
              <Badge className="pointer-events-auto bg-terracotta text-white">
                {t("badgeSale")}
              </Badge>
            ) : null}
            {isNew ? (
              <Badge className="pointer-events-auto">{t("badgeNew")}</Badge>
            ) : null}
            {!product.availableForSale ? (
              <Badge
                variant="outline"
                className="pointer-events-auto bg-card text-muted-foreground"
              >
                {product.comingSoon ? t("badgeSoon") : t("badgeOut")}
              </Badge>
            ) : null}
          </div>

          <button
            type="button"
            className="pointer-events-auto flex size-8 items-center justify-center rounded-full bg-card/90 text-muted-foreground shadow-soft backdrop-blur transition-colors hover:text-terracotta"
          >
            <HeartIcon className="size-4" />
            <span className="sr-only">
              {t("addToFavorites", { title: product.title })}
            </span>
          </button>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-1.5 px-4 pt-4">
        {/* Two fixed lines so ratings, prices and buttons line up across a row
            whatever the length of the title. */}
        <h3 className="line-clamp-2 min-h-10 font-sans text-sm leading-snug font-medium">
          {hasPage ? (
            <Link href={href} className="transition-colors hover:text-primary">
              {product.title}
            </Link>
          ) : (
            product.title
          )}
        </h3>

        {product.rating ? (
          <RatingStars
            value={product.rating.value}
            count={product.rating.count}
          />
        ) : null}

        <Price
          amount={product.priceRange.minVariantPrice.amount}
          currencyCode={product.priceRange.minVariantPrice.currencyCode}
          compareAtAmount={product.compareAtPriceRange?.minVariantPrice.amount}
          className="mt-auto pt-0.5 text-base"
        />
      </CardContent>

      <CardFooter className="border-t-0 bg-transparent p-4 pt-3">
        <QuickAddButton product={product} />
      </CardFooter>
    </Card>
  );
}
