"use client";

import { SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

function SearchField({
  className,
  autoFocus,
  onSubmitted,
}: {
  className?: string;
  autoFocus?: boolean;
  onSubmitted?: () => void;
}) {
  const t = useTranslations("Search");
  // The locale-aware router, so a French search lands on `/fr/boutique`.
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchParams.get("q") ?? "");

  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const query = value.trim();
        router.push({ pathname: "/shop", query: query ? { q: query } : {} });
        onSubmitted?.();
      }}
    >
      <Input
        name="q"
        type="search"
        autoFocus={autoFocus}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={t("placeholder")}
        aria-label={t("label")}
        className="h-11 rounded-md pr-11"
      />
      <Button
        type="submit"
        variant="ghost"
        size="icon-sm"
        className="absolute top-1/2 right-2 -translate-y-1/2"
      >
        <SearchIcon />
        <span className="sr-only">{t("submit")}</span>
      </Button>
    </form>
  );
}

/** Inline field used inside the mobile menu, where a dialog would be overkill. */
export function InlineSearch({
  className,
  onSubmitted,
}: {
  className?: string;
  onSubmitted?: () => void;
}) {
  return <SearchField className={className} onSubmitted={onSubmitted} />;
}

export function SearchDialog() {
  const t = useTranslations("Search");
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="ghost" size="icon-lg" className="rounded-full" />
        }
      >
        <SearchIcon className="size-5" />
        <span className="sr-only">{t("trigger")}</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {t("dialogTitle")}
          </DialogTitle>
          <DialogDescription>{t("dialogDescription")}</DialogDescription>
        </DialogHeader>
        <SearchField autoFocus onSubmitted={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
