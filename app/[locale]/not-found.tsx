import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/**
 * A not-found boundary receives no `params`, so it cannot call
 * `setRequestLocale` the way every page does. next-intl therefore reaches for
 * `headers()` to know which language to answer in — a per-request read, which
 * under `cacheComponents` must sit behind a `<Suspense>` boundary or the render
 * throws `DYNAMIC_SERVER_USAGE` and the 404 is served as a 500.
 */
async function NotFoundContent() {
  const t = await getTranslations("NotFound");

  return (
    <>
      <h1 className="text-3xl">{t("title")}</h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Button nativeButton={false} render={<Link href="/shop" />}>
          {t("browseShop")}
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/" />}
        >
          {t("backHome")}
        </Button>
      </div>
    </>
  );
}

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <p className="font-display text-6xl font-bold text-primary/30">404</p>
      <Suspense fallback={<div className="min-h-40" />}>
        <NotFoundContent />
      </Suspense>
    </div>
  );
}
