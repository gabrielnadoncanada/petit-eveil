import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LegalPage, type LegalSection } from "@/components/legal/legal-page";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { alternates } from "@/lib/metadata";

/**
 * Last substantive revision of the policy text. Bump it whenever the wording
 * changes in any language — the date is shown to visitors and matters legally.
 */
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
  const t = await getTranslations({ locale, namespace: "Privacy" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/privacy-policy", locale),
  };
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Privacy");
  const sections = t.raw("sections") as LegalSection[];

  return (
    <LegalPage
      title={t("title")}
      description={t("description")}
      lastUpdated={LAST_UPDATED}
      sections={sections}
      footer={
        <p>
          {t.rich("footer", {
            terms: (chunks) => (
              <Link
                href="/terms-and-conditions"
                className="font-medium text-primary underline underline-offset-2"
              >
                {chunks}
              </Link>
            ),
            shipping: (chunks) => (
              <Link
                href="/shipping-and-returns"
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
