"use client";

import { SlidersHorizontalIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { FilterPanel } from "@/components/search/filter-panel";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { countActiveFilters, type ActiveFilters } from "@/lib/filters";

export function FilterSheet({
  filters,
  counts,
  inStockCount,
}: {
  filters: ActiveFilters;
  counts: Record<string, number>;
  inStockCount: number;
}) {
  const t = useTranslations("Filters");
  const [open, setOpen] = useState(false);
  const activeCount = countActiveFilters(filters);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="outline" className="h-10 bg-card lg:hidden" />}
      >
        <SlidersHorizontalIcon />
        {t("openFilters")}
        {activeCount ? (
          <span className="ml-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground tabular-nums">
            {activeCount}
          </span>
        ) : null}
      </SheetTrigger>

      <SheetContent side="left" className="w-[88vw] sm:max-w-sm">
        <SheetHeader className="border-b p-5">
          <SheetTitle className="font-display text-xl">{t("sheetTitle")}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-5">
          <FilterPanel
            filters={filters}
            counts={counts}
            inStockCount={inStockCount}
            onNavigate={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
