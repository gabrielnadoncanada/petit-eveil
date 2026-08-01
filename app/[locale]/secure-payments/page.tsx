import {
  BanknoteIcon,
  EyeOffIcon,
  GiftIcon,
  LockIcon,
  ReceiptIcon,
  ShieldCheckIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { PaymentMethods } from "@/components/icons/payment";
import { Faq, faqEntries } from "@/components/sections/faq";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { CURRENCY_CODE } from "@/lib/market";
import { alternates } from "@/lib/metadata";

const GUARANTEES = [
  { icon: LockIcon, key: "encryption" },
  { icon: EyeOffIcon, key: "noCard" },
  { icon: ShieldCheckIcon, key: "pci" },
  { icon: BanknoteIcon, key: "threeDs" },
] as const;

const FAQ_KEYS = [
  "whenCharged",
  "amountDiffers",
  "cardDeclined",
  "instalments",
  "invoice",
  "doubleCharge",
] as const;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "SecurePayments" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/secure-payments", locale),
  };
}

export default async function SecurePaymentsPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("SecurePayments");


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
        <section aria-labelledby="methods-title">
          <h2 id="methods-title" className="text-balance">
            {t("methodsTitle")}
          </h2>
          <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {t("methodsIntro", { currency: CURRENCY_CODE })}
          </p>
          <div className="mt-6">
            <PaymentMethods />
          </div>
        </section>

        <section className="mt-16" aria-labelledby="guarantees-title">
          <h2 id="guarantees-title" className="text-balance">
            {t("guaranteesTitle")}
          </h2>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {GUARANTEES.map((guarantee) => (
              <li key={guarantee.key}>
                <Card className="h-full">
                  <CardContent className="flex h-full items-start gap-4 py-6">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
                      <guarantee.icon
                        className="size-5 text-primary"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold">
                        {t(`guarantees.${guarantee.key}.title`)}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {t(`guarantees.${guarantee.key}.description`)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16" aria-labelledby="taxes-title">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <div>
              <h2
                id="taxes-title"
                className="flex items-center gap-2 text-balance text-2xl"
              >
                <ReceiptIcon
                  className="size-5 text-primary"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                {t("taxesTitle")}
              </h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                {t("taxesBody1")}
              </p>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                {t("taxesBody2")}
              </p>
            </div>

            <div>
              <h2 className="flex items-center gap-2 text-balance text-2xl">
                <GiftIcon
                  className="size-5 text-primary"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                {t("giftCardsTitle")}
              </h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                {t("giftCardsBody1")}
              </p>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                {t("giftCardsBody2")}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-16" aria-labelledby="payment-faq-title">
          <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-12">
            <h2 id="payment-faq-title" className="text-balance">
              {t("faqTitle")}
            </h2>
            <Faq entries={faqEntries(t, "faq", FAQ_KEYS)} />
          </div>
        </section>

        <section className="mt-16 rounded-2xl border bg-card px-6 py-10 text-center sm:px-10">
          <h2 className="text-balance text-2xl">{t("ctaTitle")}</h2>
          <p className="mx-auto mt-2 max-w-xl text-pretty leading-relaxed text-muted-foreground">
            {t("ctaDescription")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              className="h-12 px-6"
              nativeButton={false}
              render={<Link href="/contact" />}
            >
              {t("ctaWrite")}
            </Button>
            <Button
              variant="outline"
              className="h-12 px-6"
              nativeButton={false}
              render={<Link href="/privacy-policy" />}
            >
              {t("ctaPrivacy")}
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
