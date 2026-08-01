import { TruckIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { CURRENCY_CODE, FREE_SHIPPING_THRESHOLD } from "@/lib/market";
import { cn, formatPrice } from "@/lib/utils";

export function FreeShippingMeter({
  subtotal,
  className,
  showAmounts = true,
}: {
  subtotal: number;
  className?: string;
  showAmounts?: boolean;
}) {
  const t = useTranslations("Cart");
  const locale = useLocale();

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const unlocked = remaining === 0;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-start justify-between gap-4 text-sm">
        <p className="flex items-center gap-2 text-muted-foreground">
          <TruckIcon
            className="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          {unlocked ? (
            <span className="font-medium text-success">
              {t("freeShippingUnlocked")}
            </span>
          ) : (
            <span>
              {t.rich("freeShippingRemaining", {
                amount: formatPrice(remaining, locale),
                strong: (chunks) => (
                  <strong className="font-semibold text-foreground">
                    {chunks}
                  </strong>
                ),
              })}
            </span>
          )}
        </p>
        {showAmounts ? (
          <p className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {formatPrice(subtotal, locale)} /{" "}
            {formatPrice(FREE_SHIPPING_THRESHOLD, locale)}
          </p>
        ) : null}
      </div>

      <div
        className="h-2 w-full overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={FREE_SHIPPING_THRESHOLD}
        aria-valuenow={Math.min(subtotal, FREE_SHIPPING_THRESHOLD)}
        aria-label={t("freeShippingProgress", { currency: CURRENCY_CODE })}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
