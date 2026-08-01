"use client";

import { ShoppingCartIcon, SlidersHorizontalIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { addItem } from "@/components/cart/actions";
import { useCart } from "@/components/cart/cart-context";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/lib/shopify/types";

/**
 * Grid-level buy button. Products with more than one variant send the shopper
 * to the product page instead, since the choice cannot be made from a tile.
 */
export function QuickAddButton({ product }: { product: Product }) {
  const t = useTranslations("Product");
  const { addCartItem, setCartOpen, refreshCart } = useCart();
  const [message, setMessage] = useState<string | null>(null);

  const variant =
    product.variants.length === 1 ? product.variants[0] : undefined;

  if (!product.availableForSale) {
    return (
      <Button disabled className="w-full">
        {product.comingSoon ? t("comingSoon") : t("outOfStock")}
      </Button>
    );
  }

  if (!variant) {
    return (
      <Button
        variant="outline"
        className="w-full"
        nativeButton={false}
        render={
          <Link
            href={{
              pathname: "/product/[handle]",
              params: { handle: product.handle },
            }}
          />
        }
      >
        <SlidersHorizontalIcon />
        {t("chooseOptions")}
      </Button>
    );
  }

  return (
    <form
      className="w-full"
      action={async () => {
        addCartItem(variant, product);
        setCartOpen(true);
        toast.add({
          title: t("addedToCart"),
          description: product.title,
          type: "success",
        });
        setMessage(
          (await addItem(null, {
            selectedVariantId: variant.id,
            quantity: 1,
          })) ?? null
        );
        refreshCart();
      }}
    >
      <Button type="submit" className="w-full">
        <ShoppingCartIcon />
        {t("add")}
      </Button>
      <p aria-live="polite" className="sr-only" role="status">
        {message}
      </p>
    </form>
  );
}
