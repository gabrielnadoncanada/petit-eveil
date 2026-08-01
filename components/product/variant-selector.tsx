"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import type { ProductOption, ProductVariant } from "@/lib/shopify/types";
import { cn, formatPrice } from "@/lib/utils";

type Combination = {
  id: string;
  availableForSale: boolean;
  price: number;
  options: Record<string, string>;
};

export function VariantSelector({
  options,
  variants,
}: {
  options: ProductOption[];
  variants: ProductVariant[];
}) {
  const t = useTranslations("Product");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();

  const hasNoOptionsOrJustOneOption =
    !options.length ||
    (options.length === 1 && options[0]?.values.length === 1);

  const firstAvailable =
    variants.find((variant) => variant.availableForSale) ?? variants[0];

  // Preselect the first sellable combination so the buy button is usable on
  // arrival, matching how the product page is designed.
  useEffect(() => {
    if (hasNoOptionsOrJustOneOption || !firstAvailable) return;

    const missing = options.filter(
      (option) => !searchParams.get(option.name.toLowerCase())
    );

    if (!missing.length) return;

    const params = new URLSearchParams(searchParams.toString());
    for (const option of missing) {
      const selection = firstAvailable.selectedOptions.find(
        (entry) => entry.name === option.name
      );
      if (selection) {
        params.set(option.name.toLowerCase(), selection.value);
      }
    }

    router.replace(`?${params.toString()}`, { scroll: false });
  }, [
    firstAvailable,
    hasNoOptionsOrJustOneOption,
    options,
    router,
    searchParams,
  ]);

  if (hasNoOptionsOrJustOneOption) {
    return null;
  }

  const combinations: Combination[] = variants.map((variant) => ({
    id: variant.id,
    availableForSale: variant.availableForSale,
    price: Number.parseFloat(variant.price.amount),
    options: variant.selectedOptions.reduce<Record<string, string>>(
      (accumulator, option) => ({
        ...accumulator,
        [option.name.toLowerCase()]: option.value,
      }),
      {}
    ),
  }));

  const basePrice = Math.min(...combinations.map((entry) => entry.price));
  const currencyCode = variants[0]?.price.currencyCode;

  const updateOption = (name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(name, value);
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-5">
      {options.map((option) => {
        const optionKey = option.name.toLowerCase();

        return (
          <fieldset key={option.id}>
            <legend className="mb-2 text-sm font-medium">{option.name}</legend>
            <div className="flex flex-wrap gap-2.5">
              {option.values.map((value) => {
                // Keep the other selections fixed while testing this value.
                const candidate: Record<string, string> = {};
                searchParams.forEach((paramValue, key) => {
                  if (options.some((entry) => entry.name.toLowerCase() === key)) {
                    candidate[key] = paramValue;
                  }
                });
                candidate[optionKey] = value;

                const matching = combinations.filter((combination) =>
                  Object.entries(candidate).every(
                    ([key, selected]) => combination.options[key] === selected
                  )
                );

                const isAvailableForSale = matching.some(
                  (combination) => combination.availableForSale
                );
                const isActive = searchParams.get(optionKey) === value;

                // Cheapest variant carrying this value, for the price delta.
                const valuePrice = Math.min(
                  ...combinations
                    .filter(
                      (combination) => combination.options[optionKey] === value
                    )
                    .map((combination) => combination.price)
                );
                const delta = valuePrice - basePrice;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => updateOption(optionKey, value)}
                    aria-pressed={isActive}
                    disabled={!isAvailableForSale}
                    title={
                      isAvailableForSale
                        ? t("optionAvailable", {
                            option: option.name,
                            value,
                          })
                        : t("optionUnavailable", {
                            option: option.name,
                            value,
                          })
                    }
                    className={cn(
                      "inline-flex items-center gap-2 rounded-4xl border px-3.5 py-2 text-sm transition-colors",
                      isActive
                        ? "border-primary bg-primary/5 text-foreground"
                        : "border-border bg-card hover:border-primary/50",
                      !isAvailableForSale &&
                        "cursor-not-allowed border-dashed text-muted-foreground line-through opacity-60"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-3.5 rounded-full border transition-colors",
                        isActive
                          ? "border-primary bg-primary ring-2 ring-primary/20"
                          : "border-input bg-background"
                      )}
                    />
                    {value}
                    {delta > 0 ? (
                      <span className="text-xs text-muted-foreground">
                        + {formatPrice(delta, locale, { currencyCode })}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
