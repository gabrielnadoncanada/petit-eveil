"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { updateItemQuantity } from "@/components/cart/actions";
import { useCart } from "@/components/cart/cart-context";
import { Button } from "@/components/ui/button";
import type { CartItem } from "@/lib/shopify/types";
import { cn } from "@/lib/utils";

type OptimisticUpdate = (merchandiseId: string, type: "plus" | "minus") => void;

export function QuantityStepper({
  item,
  optimisticUpdate,
  className,
}: {
  item: CartItem;
  optimisticUpdate: OptimisticUpdate;
  className?: string;
}) {
  const t = useTranslations("Product");
  const { refreshCart } = useCart();
  const [message, setMessage] = useState<string | null>(null);
  const merchandiseId = item.merchandise.id;

  const step = (type: "plus" | "minus") => async () => {
    optimisticUpdate(merchandiseId, type);
    setMessage(
      (await updateItemQuantity(null, {
        merchandiseId,
        quantity: type === "plus" ? item.quantity + 1 : item.quantity - 1,
      })) ?? null
    );
    refreshCart();
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border border-input bg-card",
        className
      )}
    >
      <form action={step("minus")}>
        <Button
          type="submit"
          variant="ghost"
          size="icon-sm"
          className="rounded-r-none"
          aria-label={t("decreaseQuantity")}
        >
          <MinusIcon />
        </Button>
      </form>

      <span
        className="min-w-8 text-center text-sm font-medium tabular-nums"
        aria-live="polite"
      >
        {item.quantity}
      </span>

      <form action={step("plus")}>
        <Button
          type="submit"
          variant="ghost"
          size="icon-sm"
          className="rounded-l-none"
          aria-label={t("increaseQuantity")}
        >
          <PlusIcon />
        </Button>
      </form>

      <p aria-live="polite" className="sr-only" role="status">
        {message}
      </p>
    </div>
  );
}
