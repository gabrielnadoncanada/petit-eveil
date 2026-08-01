import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  MailIcon,
  PackageIcon,
  TruckIcon,
  UserRoundIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { alternates } from "@/lib/metadata";

/** Icons pair with the stage list by position. */
const STAGE_ICONS = [
  CheckCircle2Icon,
  PackageIcon,
  TruckIcon,
  CheckCircle2Icon,
];

type Stage = { status: string; timing: string; description: string };
type LateItem = { lead: string; body: string };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "OrderTracking" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/order-tracking", locale),
  };
}

export default async function OrderTrackingPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("OrderTracking");

  const stages = t.raw("stages") as Stage[];
  const lateItems = t.raw("lateItems") as LateItem[];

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
        <section aria-labelledby="find-title">
          <h2 id="find-title" className="text-balance">
            {t("findTitle")}
          </h2>
          <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {t("findIntro")}
          </p>

          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            <Card>
              <CardContent className="flex h-full flex-col gap-3 py-6">
                <span className="flex size-10 items-center justify-center rounded-full bg-secondary">
                  <MailIcon
                    className="size-5 text-primary"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </span>
                <h3 className="font-display text-lg font-semibold">
                  {t("cards.email.title")}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {t.rich("cards.email.body", {
                    strong: (chunks) => (
                      <span className="text-foreground">{chunks}</span>
                    ),
                  })}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex h-full flex-col gap-3 py-6">
                <span className="flex size-10 items-center justify-center rounded-full bg-secondary">
                  <UserRoundIcon
                    className="size-5 text-primary"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </span>
                <h3 className="font-display text-lg font-semibold">
                  {t("cards.account.title")}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {t("cards.account.body")}
                </p>
                <Button
                  variant="outline"
                  className="mt-auto w-fit"
                  nativeButton={false}
                  render={<Link href="/account" />}
                >
                  {t("accountCta")}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex h-full flex-col gap-3 py-6">
                <span className="flex size-10 items-center justify-center rounded-full bg-secondary">
                  <TruckIcon
                    className="size-5 text-primary"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </span>
                <h3 className="font-display text-lg font-semibold">
                  {t("cards.carrier.title")}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {t("cards.carrier.body")}
                </p>
              </CardContent>
            </Card>
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            {t("noAccountNote")}
          </p>
        </section>

        <section className="mt-16" aria-labelledby="stages-title">
          <h2 id="stages-title" className="text-balance">
            {t("stagesTitle")}
          </h2>

          <ol className="mt-8 flex flex-col gap-4">
            {stages.map((stage, index) => {
              const Icon = STAGE_ICONS[index] ?? CheckCircle2Icon;

              return (
                <li key={stage.status}>
                  <Card>
                    <CardContent className="flex flex-col gap-3 py-5 sm:flex-row sm:items-start sm:gap-6">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
                        <Icon
                          className="size-5 text-primary"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </span>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                          <h3 className="font-display text-lg font-semibold">
                            {stage.status}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {stage.timing}
                          </p>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {stage.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="mt-16" aria-labelledby="late-title">
          <div className="rounded-2xl bg-secondary/50 px-6 py-8 sm:px-10">
            <h2
              id="late-title"
              className="flex items-center gap-2 text-balance text-2xl"
            >
              <AlertTriangleIcon
                className="size-5 text-primary"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              {t("lateTitle")}
            </h2>
            <ul className="mt-5 flex max-w-3xl flex-col gap-3 leading-relaxed text-muted-foreground [&_li]:relative [&_li]:pl-5 [&_li]:before:absolute [&_li]:before:top-[0.6em] [&_li]:before:left-0 [&_li]:before:size-1.5 [&_li]:before:rounded-full [&_li]:before:bg-sage [&_li]:before:content-['']">
              {lateItems.map((item) => (
                <li key={item.lead}>
                  <strong className="font-medium text-foreground">
                    {item.lead}
                  </strong>{" "}
                  {item.body}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                className="h-12 px-6"
                nativeButton={false}
                render={<Link href="/contact" />}
              >
                {t("ctaReport")}
              </Button>
              <Button
                variant="outline"
                className="h-12 px-6"
                nativeButton={false}
                render={<Link href="/shipping-and-returns" />}
              >
                {t("ctaDelays")}
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
