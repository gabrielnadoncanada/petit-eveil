import { TruckIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { CURRENCY_CODE, FREE_SHIPPING_THRESHOLD } from "@/lib/market";
import { formatPrice } from "@/lib/utils";

export function AnnouncementBar() {
  const t = useTranslations("Announcement");
  const locale = useLocale();

  return (
    <div className="bg-primary text-primary-foreground">
      <p className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium sm:text-sm">
        <TruckIcon className="size-4 shrink-0" aria-hidden="true" />
        {t("freeShipping", {
          amount: formatPrice(FREE_SHIPPING_THRESHOLD, locale),
          currency: CURRENCY_CODE,
        })}
      </p>
    </div>
  );
}
