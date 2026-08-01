"use client";

import { GlobeIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useTransition } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePathname, useRouter } from "@/i18n/navigation";
import { localeNames, locales, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/**
 * `useSearchParams` opts a component out of static rendering unless it sits
 * behind a Suspense boundary — and the switcher is in the header and footer of
 * every page, so without this the whole storefront would render on demand.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  return (
    <Suspense fallback={<div className="h-9 w-24" />}>
      <LanguageSelect className={className} />
    </Suspense>
  );
}

/**
 * Switches locale **in place**: `usePathname` from `@/i18n/navigation` returns
 * the internal pathname (`/shop/[collection]`), `useParams` the values that
 * fill it, and the search params carry the shopper's filters and sort order
 * across. Nothing here sends anyone back to the home page.
 */
function LanguageSelect({ className }: { className?: string }) {
  const t = useTranslations("LanguageSwitcher");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const query = Object.fromEntries(searchParams.entries());

  return (
    <Select
      value={locale}
      onValueChange={(next) => {
        if (next === locale) return;

        startTransition(() => {
          router.replace(
            // `params` is typed loosely by Next; the pathname it belongs to is
            // the one we just read, so the pair is always consistent.
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            { pathname, params: params as any, query },
            { locale: next as Locale, scroll: false }
          );
        });
      }}
    >
      <SelectTrigger
        aria-label={t("chooseLanguage")}
        className={cn(
          "h-9 w-auto gap-1.5 border-0 bg-transparent px-2 text-sm shadow-none hover:bg-accent",
          isPending && "opacity-60",
          className
        )}
      >
        <GlobeIcon className="size-4 shrink-0" aria-hidden="true" />
        {/* Base UI renders the raw value unless we map it back to a label. */}
        <SelectValue>
          {(value: string) => localeNames[value as Locale] ?? value}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {locales.map((entry) => (
          <SelectItem key={entry} value={entry}>
            <span lang={entry}>{localeNames[entry]}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
