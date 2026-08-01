import {
  ClockIcon,
  MailIcon,
  PackageCheckIcon,
  RotateCcwIcon,
  TruckIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Faq, faqEntries } from "@/components/sections/faq";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import {
  FREE_SHIPPING_THRESHOLD,
  RETURN_FEE,
  SHIPPING_ZONES,
} from "@/lib/market";
import { alternates } from "@/lib/metadata";
import { formatPrice } from "@/lib/utils";

const FAQ_KEYS = [
  "whenShipped",
  "pickupPoint",
  "markedDelivered",
  "refusedParcel",
  "international",
  "outOfStockItem",
] as const;

type Step = { title: string; description: string };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Shipping" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/shipping-and-returns", locale),
  };
}

export default async function ShippingReturnsPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Shipping");


  const threshold = formatPrice(FREE_SHIPPING_THRESHOLD, locale);
  const steps = t.raw("steps") as Step[];

  return (
    <>
      <div className="border-b bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="mt-3 text-balance">{t("title")}</h1>
          <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {t("intro")}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ul className="grid gap-4 sm:grid-cols-3">
          <Highlight
            icon={TruckIcon}
            title={t("highlights.freeShipping.title", { amount: threshold })}
            detail={t("highlights.freeShipping.detail")}
          />
          <Highlight
            icon={ClockIcon}
            title={t("highlights.preparation.title")}
            detail={t("highlights.preparation.detail")}
          />
          <Highlight
            icon={RotateCcwIcon}
            title={t("highlights.returns.title")}
            detail={t("highlights.returns.detail")}
          />
        </ul>

        <section className="mt-16" aria-labelledby="delays-title">
          <h2 id="delays-title" className="text-balance">
            {t("delaysTitle")}
          </h2>
          <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {t("delaysIntro")}
          </p>

          <div className="mt-6 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("tableDestination")}</TableHead>
                  <TableHead>{t("tableDelay")}</TableHead>
                  <TableHead className="text-right">{t("tableCost")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {SHIPPING_ZONES.map((zone) => (
                  <TableRow key={zone.id}>
                    <TableCell className="font-medium">
                      {t(`destinations.${zone.id}.zone`)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {t(`destinations.${zone.id}.delay`)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatPrice(zone.cost, locale)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            {t("feesNote", { amount: threshold })}
          </p>
        </section>

        <section className="mt-16" aria-labelledby="returns-title">
          <h2 id="returns-title" className="text-balance">
            {t("returnsTitle")}
          </h2>
          <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {t("returnsIntro")}
          </p>

          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title} className="flex flex-col gap-2">
                <span className="flex size-9 items-center justify-center rounded-full bg-secondary font-display text-sm font-semibold text-primary">
                  {index + 1}
                </span>
                <h3 className="mt-1 font-display text-lg font-semibold">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <Card>
              <CardContent className="py-5">
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
                  <PackageCheckIcon
                    className="size-4 text-primary"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  {t("returnFeesTitle")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t("returnFeesBody", {
                    amount: formatPrice(RETURN_FEE, locale),
                  })}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-5">
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
                  <RotateCcwIcon
                    className="size-4 text-primary"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  {t("exchangesTitle")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t("exchangesBody")}
                </p>
              </CardContent>
            </Card>
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            {t.rich("exclusions", {
              link: (chunks) => (
                <Link
                  href="/terms-and-conditions"
                  className="font-medium text-primary underline underline-offset-2"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </section>

        <section className="mt-16" aria-labelledby="shipping-faq-title">
          <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-12">
            <h2 id="shipping-faq-title" className="text-balance">
              {t("faqTitle")}
            </h2>
            <Faq entries={faqEntries(t, "faq", FAQ_KEYS)} />
          </div>
        </section>

        <section className="mt-16 rounded-2xl border bg-card px-6 py-10 text-center sm:px-10">
          <MailIcon
            className="mx-auto size-6 text-primary"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h2 className="mt-4 text-balance text-2xl">{t("ctaTitle")}</h2>
          <p className="mx-auto mt-2 max-w-xl text-pretty leading-relaxed text-muted-foreground">
            {t("ctaDescription")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              className="h-12 px-6"
              nativeButton={false}
              render={<Link href="/order-tracking" />}
            >
              {t("ctaTrack")}
            </Button>
            <Button
              variant="outline"
              className="h-12 px-6"
              nativeButton={false}
              render={<Link href="/contact" />}
            >
              {t("ctaWrite")}
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}

function Highlight({
  icon: Icon,
  title,
  detail,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  detail: string;
}) {
  return (
    <li>
      <Card>
        <CardContent className="flex items-start gap-4 py-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
            <Icon className="size-5 text-primary" strokeWidth={1.6} />
          </span>
          <div>
            <p className="font-medium">{title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{detail}</p>
          </div>
        </CardContent>
      </Card>
    </li>
  );
}
