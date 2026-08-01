"use client";

import { Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { removeItem } from "@/components/cart/actions";
import { useCart } from "@/components/cart/cart-context";
import { Button } from "@/components/ui/button";
import type { CartItem } from "@/lib/shopify/types";

export function DeleteItemButton({
  item,
  optimisticUpdate,
}: {
  item: CartItem;
  optimisticUpdate: (merchandiseId: string, type: "delete") => void;
}) {
  const t = useTranslations("Cart");
  const { refreshCart } = useCart();
  const [message, setMessage] = useState<string | null>(null);
  const merchandiseId = item.merchandise.id;

  return (
    <form
      action={async () => {
        optimisticUpdate(merchandiseId, "delete");
        setMessage((await removeItem(null, merchandiseId)) ?? null);
        refreshCart();
      }}
    >
      <Button
        type="submit"
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground hover:text-destructive"
      >
        <Trash2Icon />
        <span className="sr-only">
          {t("remove", { title: item.merchandise.product.title })}
        </span>
      </Button>
      <p aria-live="polite" className="sr-only" role="status">
        {message}
      </p>
    </form>
  );
}
