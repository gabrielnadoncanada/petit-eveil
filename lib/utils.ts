import { clsx, type ClassValue } from "clsx";
import type { ReadonlyURLSearchParams } from "next/navigation";
import { twMerge } from "tailwind-merge";

import { localeTags, type Locale } from "@/i18n/routing";
import { CURRENCY_CODE } from "@/lib/market";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const baseUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const createUrl = (
  pathname: string,
  params: URLSearchParams | ReadonlyURLSearchParams
) => {
  const paramsString = params.toString();
  const queryString = `${paramsString.length ? "?" : ""}${paramsString}`;

  return `${pathname}${queryString}`;
};

export const ensureStartsWith = (stringToCheck: string, startsWith: string) =>
  stringToCheck.startsWith(startsWith)
    ? stringToCheck
    : `${startsWith}${stringToCheck}`;

/**
 * Shopify returns money as `{ amount: "34.90", currencyCode: "CAD" }`. The
 * amount is the same in every language — only its presentation changes:
 * `34,90 $` in `fr-CA`, `$34.90` in `en-CA`, `$ 34.90` in `es-MX`.
 *
 * The locale is a required argument on purpose: a caller that forgets it does
 * not silently fall back to French, it fails to compile.
 */
export function formatPrice(
  amount: string | number,
  locale: Locale,
  {
    currencyCode = CURRENCY_CODE,
    withCurrencyCode = false,
  }: { currencyCode?: string; withCurrencyCode?: boolean } = {}
) {
  const value = typeof amount === "string" ? Number.parseFloat(amount) : amount;
  const formatted = new Intl.NumberFormat(localeTags[locale], {
    style: "currency",
    currency: currencyCode,
    currencyDisplay: "narrowSymbol",
  }).format(Number.isFinite(value) ? value : 0);

  return withCurrencyCode ? `${formatted} ${currencyCode}` : formatted;
}

/**
 * Defaults to UTC because most values here are calendar dates, not instants:
 * `"2026-06-18"` parses as UTC midnight and would otherwise display as 17 June
 * for every visitor west of Greenwich. Pass `{ timeZone: SHOP_TIME_ZONE }` from
 * `lib/market` for a real timestamp such as an order date.
 */
export function formatDate(
  value: string | Date,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = {}
) {
  return new Intl.DateTimeFormat(localeTags[locale], {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
    ...options,
  }).format(new Date(value));
}
