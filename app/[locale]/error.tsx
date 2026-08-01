"use client";

import { TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { reset: () => void }) {
  const t = useTranslations("ErrorPage");

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-secondary">
        <TriangleAlertIcon
          className="size-6 text-terracotta"
          aria-hidden="true"
        />
      </span>
      <h1 className="text-3xl">{t("title")}</h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <Button className="mt-2" onClick={() => reset()}>
        {t("retry")}
      </Button>
    </div>
  );
}
