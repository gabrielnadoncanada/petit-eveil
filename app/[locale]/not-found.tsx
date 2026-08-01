import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("NotFound");

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <p className="font-display text-6xl font-bold text-primary/30">404</p>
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
    </div>
  );
}
