"use client";

import { useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { defaultSort, sorting } from "@/lib/constants";

const DEFAULT_VALUE = "relevance";

export function SortSelect() {
  const t = useTranslations("Sorting");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get("sort") ?? DEFAULT_VALUE;

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="sort"
        className="hidden text-sm whitespace-nowrap text-muted-foreground sm:block"
      >
        {t("label")}
      </label>
      <Select
        value={current}
        onValueChange={(value) => {
          const params = new URLSearchParams(searchParams.toString());
          if (!value || value === DEFAULT_VALUE) {
            params.delete("sort");
          } else {
            params.set("sort", value);
          }
          const query = params.toString();
          router.replace(query ? `${pathname}?${query}` : pathname, {
            scroll: false,
          });
        }}
      >
        <SelectTrigger id="sort" className="h-10 w-48 rounded-md bg-card">
          {/* Base UI renders the raw value unless we map it back to a label. */}
          <SelectValue>
            {(value: string) => {
              const item = sorting.find(
                (entry) => (entry.slug ?? DEFAULT_VALUE) === value
              );
              return t(item?.key ?? defaultSort.key);
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {sorting.map((item) => (
            <SelectItem key={item.key} value={item.slug ?? DEFAULT_VALUE}>
              {t(item.key)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
