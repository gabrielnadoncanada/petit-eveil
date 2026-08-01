"use client";

import { XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  FILTER_GROUPS,
  IN_STOCK_PARAM,
  PRICE_MAX_PARAM,
  PRICE_MIN_PARAM,
  type ActiveFilters as ActiveFiltersType,
} from "@/lib/filters";
import { cn, formatPrice } from "@/lib/utils";

type Chip = {
  key: string;
  label: string;
  clear: (params: URLSearchParams) => void;
};

export function ActiveFilters({
  filters,
  className,
}: {
  filters: ActiveFiltersType;
  className?: string;
}) {
  const t = useTranslations("Filters");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const chips: Chip[] = [];

  for (const group of FILTER_GROUPS) {
    for (const value of filters.groups[group.id] ?? []) {
      const option = group.options.find((entry) => entry.value === value);
      if (!option) continue;

      chips.push({
        key: `${group.id}:${value}`,
        label: t(option.labelKey),
        clear: (params) => {
          const rest = (filters.groups[group.id] ?? []).filter(
            (entry) => entry !== value
          );
          if (rest.length) {
            params.set(group.id, rest.join(","));
          } else {
            params.delete(group.id);
          }
        },
      });
    }
  }

  if (filters.priceMin !== undefined || filters.priceMax !== undefined) {
    const min =
      filters.priceMin !== undefined
        ? formatPrice(filters.priceMin, locale)
        : undefined;
    const max =
      filters.priceMax !== undefined
        ? formatPrice(filters.priceMax, locale)
        : undefined;

    const label =
      min && max
        ? t("priceBetween", { min, max })
        : max
          ? t("priceUnder", { max })
          : t("priceOver", { min: min! });

    chips.push({
      key: "price",
      label,
      clear: (params) => {
        params.delete(PRICE_MIN_PARAM);
        params.delete(PRICE_MAX_PARAM);
      },
    });
  }

  if (filters.inStockOnly) {
    chips.push({
      key: "stock",
      label: t("inStock"),
      clear: (params) => params.delete(IN_STOCK_PARAM),
    });
  }

  if (!chips.length) {
    return null;
  }

  const navigate = (params: URLSearchParams) => {
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {chips.map((chip) => (
        <li key={chip.key}>
          <button
            type="button"
            onClick={() => {
              const params = new URLSearchParams(searchParams.toString());
              chip.clear(params);
              navigate(params);
            }}
            className="inline-flex items-center gap-1.5 rounded-4xl bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/85"
          >
            {chip.label}
            <XIcon className="size-3" aria-hidden="true" />
            <span className="sr-only">
              {t("removeFilter", { label: chip.label })}
            </span>
          </button>
        </li>
      ))}

      <li>
        <button
          type="button"
          onClick={() => {
            const params = new URLSearchParams(searchParams.toString());
            for (const group of FILTER_GROUPS) params.delete(group.id);
            params.delete(IN_STOCK_PARAM);
            params.delete(PRICE_MIN_PARAM);
            params.delete(PRICE_MAX_PARAM);
            navigate(params);
          }}
          className="text-xs font-medium text-muted-foreground underline underline-offset-2 hover:text-foreground"
        >
          {t("clearAll")}
        </button>
      </li>
    </ul>
  );
}
