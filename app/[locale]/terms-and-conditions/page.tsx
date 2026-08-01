import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LegalPage, type LegalSection } from "@/components/legal/legal-page";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/market";
import { alternates } from "@/lib/metadata";
import { formatPrice } from "@/lib/utils";

/** Last substantive revision of the terms below. */
const LAST_UPDATED = "2026-07-01T00:00:00Z";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Terms" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/terms-and-conditions", locale),
  };
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Terms");
  const threshold = formatPrice(FREE_SHIPPING_THRESHOLD, locale);

  // The free-shipping threshold is market data, so it is injected into the
  // clause rather than written into each translation, where the three copies
  // would eventually drift apart.
  const sections = (t.raw("sections") as LegalSection[]).map((section) => ({
    ...section,
    body: section.body.replace("{amount}", threshold),
  }));

  return (
    <LegalPage
      title={t("title")}
      description={t("description")}
      lastUpdated={LAST_UPDATED}
      sections={sections}
      footer={
        <p>
          {t.rich("footer", {
            privacy: (chunks) => (
              <Link
                href="/privacy-policy"
                className="font-medium text-primary underline underline-offset-2"
              >
                {chunks}
              </Link>
            ),
            faq: (chunks) => (
              <Link
                href="/faq"
                className="font-medium text-primary underline underline-offset-2"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      }
    />
  );
}
