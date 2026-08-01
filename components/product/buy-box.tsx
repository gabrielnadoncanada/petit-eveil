"use client";

import { ShoppingCartIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { addItem } from "@/components/cart/actions";
import { BuyNowButton } from "@/components/cart/buy-now-button";
import { useCart } from "@/components/cart/cart-context";
import { QuantityPicker } from "@/components/cart/quantity-picker";
import { VariantSelector } from "@/components/product/variant-selector";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { DEFAULT_OPTION } from "@/lib/constants";
import type { Product, ProductVariant } from "@/lib/shopify/types";

/** Resolves the variant matching the option values held in the URL. */
function useSelectedVariant(product: Product) {
  const searchParams = useSearchParams();
  const { variants } = product;

  if (variants.length === 1) {
    return variants[0];
  }

  return variants.find((variant: ProductVariant) =>
    variant.selectedOptions.every(
      (option) => option.value === searchParams.get(option.name.toLowerCase())
    )
  );
}

/**
 * The selected variant is read from the URL query, which is per-request data:
 * behind a boundary, the rest of the product page still prerenders.
 */
export function BuyBox({ product }: { product: Product }) {
  return (
    <Suspense fallback={<BuyBoxSkeleton />}>
      <BuyBoxForm product={product} />
    </Suspense>
  );
}

function BuyBoxSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <div className="h-12 animate-pulse rounded-md bg-secondary/50" />
      <div className="h-12 animate-pulse rounded-md bg-secondary/50" />
    </div>
  );
}

function BuyBoxForm({ product }: { product: Product }) {
  const t = useTranslations("Product");
  const { availableForSale } = product;
  const { addCartItem, setCartOpen, refreshCart } = useCart();
  const [message, setMessage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const selectedVariant = useSelectedVariant(product);
  const isDisabled = !availableForSale || !selectedVariant;

  const label = !availableForSale
    ? product.comingSoon
      ? t("comingSoon")
      : t("outOfStock")
    : !selectedVariant
      ? t("chooseAnOption")
      : t("addToCart");

  return (
    <div className="flex flex-col gap-6">
      <VariantSelector options={product.options} variants={product.variants} />

      <div className="flex flex-col gap-3">
        <div className="flex items-stretch gap-3">
          <QuantityPicker value={quantity} onChange={setQuantity} />

          <form
            className="flex-1"
            action={async () => {
              if (!selectedVariant) return;
              addCartItem(selectedVariant, product, quantity);
              setCartOpen(true);
              toast.add({
                title: t("addedToCart"),
                description:
                  selectedVariant.title === DEFAULT_OPTION
                    ? product.title
                    : `${product.title} — ${selectedVariant.title}`,
                type: "success",
              });
              setMessage(
                (await addItem(null, {
                  selectedVariantId: selectedVariant.id,
                  quantity,
                })) ?? null
              );
              refreshCart();
            }}
          >
            <Button
              type="submit"
              disabled={isDisabled}
              className="h-12 w-full text-sm"
            >
              <ShoppingCartIcon />
              {label}
            </Button>
          </form>
        </div>

        <BuyNowButton
          selectedVariantId={selectedVariant?.id}
          disabled={!availableForSale}
        />

        <p aria-live="polite" className="sr-only" role="status">
          {message}
        </p>
      </div>
    </div>
  );
}
