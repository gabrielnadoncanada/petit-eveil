import { useLocale } from "next-intl";

import { CURRENCY_CODE } from "@/lib/market";
import { cn, formatPrice } from "@/lib/utils";

export function Price({
  amount,
  currencyCode = CURRENCY_CODE,
  compareAtAmount,
  withCurrencyCode = false,
  className,
  compareClassName,
}: {
  amount: string;
  currencyCode?: string;
  compareAtAmount?: string;
  withCurrencyCode?: boolean;
  className?: string;
  compareClassName?: string;
}) {
  const locale = useLocale();

  const showCompare =
    compareAtAmount &&
    Number.parseFloat(compareAtAmount) > Number.parseFloat(amount);

  return (
    <span className="inline-flex items-baseline gap-2">
      <span className={cn("font-medium tabular-nums", className)}>
        {formatPrice(amount, locale, { currencyCode, withCurrencyCode })}
        <span className="sr-only"> {currencyCode}</span>
      </span>
      {showCompare ? (
        <span
          className={cn(
            "text-sm text-muted-foreground line-through tabular-nums",
            compareClassName
          )}
        >
          {formatPrice(compareAtAmount, locale, { currencyCode })}
        </span>
      ) : null}
    </span>
  );
}
