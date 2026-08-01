import { MailIcon, MessageCircleIcon, TruckIcon } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Faq, faqEntries } from "@/components/sections/faq";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { FAQ_SECTIONS } from "@/lib/faq";
import { alternates } from "@/lib/metadata";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Faq" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/faq", locale),
  };
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Faq");


  // One `FAQPage` per language, each carrying that language's questions —
  // otherwise Google would attach French answers to the Spanish page.
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: FAQ_SECTIONS.flatMap((section) =>
      section.keys.map((key) => ({
        "@type": "Question",
        name: t(`entries.${key}.question`),
        acceptedAnswer: {
          "@type": "Answer",
          text: t(`entries.${key}.answer`),
        },
      }))
    ),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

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
        <div className="grid gap-10 lg:grid-cols-[16rem_1fr] lg:gap-16">
          <nav
            aria-label={t("navLabel")}
            className="lg:sticky lg:top-28 lg:self-start"
          >
            <p className="font-display text-base font-semibold">
              {t("onThisPage")}
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 lg:flex-col lg:gap-2">
              {FAQ_SECTIONS.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {t(`sections.${section.id}`)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-12">
            {FAQ_SECTIONS.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="scroll-mt-28"
              >
                <h2 id={`${section.id}-title`} className="text-2xl">
                  {t(`sections.${section.id}`)}
                </h2>
                <Faq entries={faqEntries(t, "entries", section.keys)} className="mt-2" />
              </section>
            ))}
          </div>
        </div>

        <section
          aria-labelledby="faq-contact-title"
          className="mt-16 rounded-2xl border bg-card px-6 py-10 sm:px-10"
        >
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <h2 id="faq-contact-title" className="text-balance text-2xl">
                {t("contactTitle")}
              </h2>
              <p className="mt-2 max-w-xl text-pretty leading-relaxed text-muted-foreground">
                {t("contactDescription")}
              </p>

              <ul className="mt-6 grid gap-4 sm:grid-cols-3">
                <ContactHint
                  icon={MailIcon}
                  title={t("hints.email.title")}
                  detail={t("hints.email.detail")}
                />
                <ContactHint
                  icon={MessageCircleIcon}
                  title={t("hints.advice.title")}
                  detail={t("hints.advice.detail")}
                />
                <ContactHint
                  icon={TruckIcon}
                  title={t("hints.tracking.title")}
                  detail={t("hints.tracking.detail")}
                />
              </ul>
            </div>

            <Button
              className="h-12 px-6"
              nativeButton={false}
              render={<Link href="/contact" />}
            >
              {t("contactCta")}
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}

function ContactHint({
  icon: Icon,
  title,
  detail,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  detail: string;
}) {
  return (
    <li className="flex flex-col gap-1.5">
      <Icon className="size-5 text-primary" strokeWidth={1.6} />
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs text-muted-foreground">{detail}</p>
    </li>
  );
}
