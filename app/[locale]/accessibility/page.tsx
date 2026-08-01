import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LegalPage, type LegalSection } from "@/components/legal/legal-page";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { alternates } from "@/lib/metadata";

/** Bump when the audit is redone or a listed limitation is resolved. */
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
  const t = await getTranslations({ locale, namespace: "Accessibility" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/accessibility", locale),
  };
}

export default async function AccessibilityPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Accessibility");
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
            contact: (chunks) => (
              <Link
                href="/contact"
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
