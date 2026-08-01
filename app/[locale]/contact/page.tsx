import {
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PackageIcon,
  PhoneIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ContactForm } from "@/components/contact/contact-form";
import { Faq, faqEntries } from "@/components/sections/faq";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { GENERAL_FAQ_KEYS } from "@/lib/faq";
import { alternates } from "@/lib/metadata";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_HREF,
  COMPANY_NAME,
  RETURNS_EMAIL,
  WORKSHOP_ADDRESS,
} from "@/lib/site";

type Hours = { days: string; hours: string };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/contact", locale),
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Contact");
  const faq = await getTranslations("Faq");

  // Addresses and the phone number are contact data, not copy: only the label
  // and the turnaround promise are translated.
  const channels = [
    {
      icon: MailIcon,
      key: "email",
      value: CONTACT_EMAIL,
      href: `mailto:${CONTACT_EMAIL}`,
    },
    {
      icon: PhoneIcon,
      key: "phone",
      value: CONTACT_PHONE,
      href: CONTACT_PHONE_HREF,
    },
    {
      icon: PackageIcon,
      key: "returns",
      value: RETURNS_EMAIL,
      href: `mailto:${RETURNS_EMAIL}`,
    },
  ] as const;

  const hours = t.raw("hours") as Hours[];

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
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <section aria-labelledby="contact-form-title">
            <h2 id="contact-form-title" className="text-2xl">
              {t("formTitle")}
            </h2>
            <p className="mt-2 text-muted-foreground">{t("formIntro")}</p>
            <div className="mt-8">
              <ContactForm />
            </div>
          </section>

          <aside className="flex flex-col gap-6">
            <ul className="flex flex-col gap-4">
              {channels.map((channel) => (
                <li key={channel.key}>
                  <Card>
                    <CardContent className="flex items-start gap-4 py-5">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
                        <channel.icon
                          className="size-5 text-primary"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium">
                          {t(`channels.${channel.key}.title`)}
                        </p>
                        <a
                          href={channel.href}
                          className="block truncate text-sm text-primary hover:underline"
                        >
                          {channel.value}
                        </a>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {t(`channels.${channel.key}.detail`)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>

            <Card>
              <CardContent className="py-5">
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                  <ClockIcon
                    className="size-4 text-primary"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  {t("hoursTitle")}
                </h2>
                <dl className="mt-3 flex flex-col gap-1.5 text-sm">
                  {hours.map((entry) => (
                    <div
                      key={entry.days}
                      className="flex items-baseline justify-between gap-4"
                    >
                      <dt className="text-muted-foreground">{entry.days}</dt>
                      <dd>{entry.hours}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-xs text-muted-foreground">
                  {t("hoursNote")}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="py-5">
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                  <MapPinIcon
                    className="size-4 text-primary"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  {t("workshopTitle")}
                </h2>
                <address className="mt-3 text-sm leading-relaxed text-muted-foreground not-italic">
                  {COMPANY_NAME}
                  {WORKSHOP_ADDRESS.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
                <p className="mt-3 text-xs text-muted-foreground">
                  {t("workshopNote")}
                </p>
              </CardContent>
            </Card>
          </aside>
        </div>

        <section className="mt-16" aria-labelledby="contact-faq-title">
          <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-12">
            <div>
              <h2 id="contact-faq-title" className="text-balance">
                {t("beforeWritingTitle")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {t.rich("beforeWritingDescription", {
                  link: (chunks) => (
                    <Link
                      href="/faq"
                      className="font-medium text-primary hover:underline"
                    >
                      {chunks}
                    </Link>
                  ),
                })}
              </p>
            </div>
            <Faq entries={faqEntries(faq, "entries", GENERAL_FAQ_KEYS)} />
          </div>
        </section>
      </div>
    </>
  );
}
