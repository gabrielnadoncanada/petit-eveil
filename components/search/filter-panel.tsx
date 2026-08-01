"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  FILTER_GROUPS,
  IN_STOCK_PARAM,
  PRICE_BRACKETS,
  PRICE_MAX_PARAM,
  PRICE_MIN_PARAM,
  type ActiveFilters,
} from "@/lib/filters";
import { cn, formatPrice } from "@/lib/utils";

export function FilterPanel({
  filters,
  counts,
  inStockCount,
  className,
  onNavigate,
}: {
  filters: ActiveFilters;
  counts: Record<string, number>;
  inStockCount: number;
  className?: string;
  onNavigate?: () => void;
}) {
  const t = useTranslations("Filters");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const commit = useCallback(
    (params: URLSearchParams) => {
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
      onNavigate?.();
    },
    [onNavigate, pathname, router]
  );

  const toggleValue = (groupId: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const active = filters.groups[groupId] ?? [];
    const next = active.includes(value)
      ? active.filter((entry) => entry !== value)
      : [...active, value];

    if (next.length) {
      params.set(groupId, next.join(","));
    } else {
      params.delete(groupId);
    }

    commit(params);
  };

  const setPriceBracket = (min?: number, max?: number) => {
    const params = new URLSearchParams(searchParams.toString());
    const isActive = filters.priceMin === min && filters.priceMax === max;

    params.delete(PRICE_MIN_PARAM);
    params.delete(PRICE_MAX_PARAM);

    if (!isActive) {
      if (min !== undefined) params.set(PRICE_MIN_PARAM, String(min));
      if (max !== undefined) params.set(PRICE_MAX_PARAM, String(max));
    }

    commit(params);
  };

  const toggleInStock = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (filters.inStockOnly) {
      params.delete(IN_STOCK_PARAM);
    } else {
      params.set(IN_STOCK_PARAM, "1");
    }
    commit(params);
  };

  const resetAll = () => {
    const params = new URLSearchParams(searchParams.toString());
    for (const group of FILTER_GROUPS) params.delete(group.id);
    params.delete(IN_STOCK_PARAM);
    params.delete(PRICE_MIN_PARAM);
    params.delete(PRICE_MAX_PARAM);
    commit(params);
  };

  const bracketLabel = (bracket: (typeof PRICE_BRACKETS)[number]) => {
    const min =
      bracket.min !== undefined ? formatPrice(bracket.min, locale) : undefined;
    const max =
      bracket.max !== undefined ? formatPrice(bracket.max, locale) : undefined;

    if (min && max) return t("priceBetween", { min, max });
    if (max) return t("priceUnder", { max });
    return t("priceOver", { min: min! });
  };

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {FILTER_GROUPS.map((group) => (
        <fieldset key={group.id}>
          <legend className="font-display text-base font-semibold">
            {t(group.titleKey)}
          </legend>
          <ul className="mt-3 flex flex-col gap-2.5">
            {group.options.map((option) => {
              const value = option.value;
              const count = counts[`${group.id}:${value}`] ?? 0;
              const checked =
                filters.groups[group.id]?.includes(value) ?? false;
              const id = `${group.id}-${value}`;

              return (
                <li key={value}>
                  <label
                    htmlFor={id}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 text-sm",
                      count === 0 && !checked && "opacity-50"
                    )}
                  >
                    <Checkbox
                      id={id}
                      checked={checked}
                      disabled={count === 0 && !checked}
                      onCheckedChange={() => toggleValue(group.id, value)}
                    />
                    <span className="flex-1">{t(option.labelKey)}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      ({count})
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}

      <Separator />

      <fieldset>
        <legend className="font-display text-base font-semibold">
          {t("price")}
        </legend>
        <ul className="mt-3 flex flex-col gap-2">
          {PRICE_BRACKETS.map((bracket) => {
            const isActive =
              filters.priceMin === bracket.min &&
              filters.priceMax === bracket.max;

            return (
              <li key={bracket.id}>
                <button
                  type="button"
                  onClick={() => setPriceBracket(bracket.min, bracket.max)}
                  aria-pressed={isActive}
                  className={cn(
                    "w-full rounded-md border px-3 py-2 text-left text-sm transition-colors",
                    isActive
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border bg-card hover:border-primary/40"
                  )}
                >
                  {bracketLabel(bracket)}
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <Separator />

      <fieldset>
        <legend className="font-display text-base font-semibold">
          {t("availability")}
        </legend>
        <label
          htmlFor="in-stock"
          className="mt-3 flex cursor-pointer items-center gap-2.5 text-sm"
        >
          <Checkbox
            id="in-stock"
            checked={filters.inStockOnly}
            onCheckedChange={toggleInStock}
          />
          <span className="flex-1">{t("inStock")}</span>
          <span className="text-xs text-muted-foreground tabular-nums">
            ({inStockCount})
          </span>
        </label>
      </fieldset>

      <Button variant="ctaOutline" className="w-full" onClick={resetAll}>
        {t("reset")}
      </Button>
    </div>
  );
}
