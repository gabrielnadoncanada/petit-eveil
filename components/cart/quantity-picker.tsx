"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Local quantity control used before an item exists in the cart. */
export function QuantityPicker({
  value,
  onChange,
  min = 1,
  max = 99,
  className,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
}) {
  const t = useTranslations("Product");

  return (
    <div
      className={cn(
        "inline-flex h-12 items-center rounded-md border border-input bg-card",
        className
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="ml-1"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <MinusIcon />
        <span className="sr-only">{t("decreaseQuantity")}</span>
      </Button>

      <span className="min-w-8 text-center text-sm font-medium tabular-nums">
        {value}
      </span>

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="mr-1"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <PlusIcon />
        <span className="sr-only">{t("increaseQuantity")}</span>
      </Button>
    </div>
  );
}
