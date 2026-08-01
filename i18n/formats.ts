import type { Formats } from "next-intl";

import { SHOP_TIME_ZONE } from "@/lib/market";

/**
 * Named date formats shared by every locale — `useFormatter().dateTime(d, "long")`.
 *
 * `long` and `monthYear` render in UTC because the values they receive are
 * calendar dates: `"2026-06-18"` parses as UTC midnight and would otherwise
 * show as 17 June for every visitor west of Greenwich. `instant` is for real
 * timestamps such as an order date, which belong to the shop's time zone.
 */
export const formats = {
  dateTime: {
    long: {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    },
    monthYear: {
      year: "numeric",
      month: "long",
      timeZone: "UTC",
    },
    instant: {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: SHOP_TIME_ZONE,
    },
  },
} satisfies Formats;
