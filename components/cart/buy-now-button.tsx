"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";

import { buyNow } from "@/components/cart/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function BuyNowButton({
  selectedVariantId,
  disabled,
  className,
}: {
  selectedVariantId: string | undefined;
  disabled?: boolean;
  className?: string;
}) {
  const t = useTranslations("Product");
  const [message, formAction] = useActionState(buyNow, null);

  return (
    <form
      action={() => formAction({ selectedVariantId, quantity: 1 })}
      className={cn("w-full", className)}
    >
      <Button
        type="submit"
        disabled={disabled || !selectedVariantId}
        variant="cta"
        className="h-12 w-full"
      >
        {t("buyNow")}
      </Button>
      <p aria-live="polite" className="sr-only" role="status">
        {message}
      </p>
    </form>
  );
}
