import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";

import { CurrentYear } from "@/components/current-year";
import { Logo } from "@/components/icons/logo";
import { PaymentMethods } from "@/components/icons/payment";
import { SOCIAL_ICONS } from "@/components/icons/social";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { NewsletterForm } from "@/components/newsletter-form";
import { Separator } from "@/components/ui/separator";
import { navHref } from "@/lib/nav";
import {
  COMPANY_NAME,
  FOOTER_COLUMNS,
  LEGAL_LINKS,
  SOCIAL_LINKS,
} from "@/lib/site";

export function Footer() {
  const t = useTranslations("Footer");
  const locale = useLocale();

  return (
    <footer className="mt-24 border-t bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(3,1fr)_1.6fr]">
          <div className="flex flex-col gap-4">
            <Link
              href={navHref({ key: "home", pathname: "/" }, locale)}
              className="w-fit"
            >
              <Logo />
              <span className="sr-only">{COMPANY_NAME}</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              {t("tagline")}
            </p>
            <ul className="flex items-center gap-2">
              {SOCIAL_LINKS.map((social) => {
                const Icon =
                  SOCIAL_ICONS[social.title as keyof typeof SOCIAL_ICONS];

                return (
                  <li key={social.title}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                    >
                      <Icon className="size-4" />
                      <span className="sr-only">{social.title}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.id} aria-labelledby={`footer-${column.id}`}>
              <h2
                id={`footer-${column.id}`}
                className="font-display text-base font-semibold"
              >
                {t(`${column.id}.title`)}
              </h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.items.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={navHref(item, locale)}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {t(item.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="flex flex-col gap-3">
            <h2 className="font-display text-base font-semibold">
              {t("newsletterTitle")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t("newsletterDescription")}
            </p>
            <NewsletterForm />
          </div>
        </div>

        <Separator className="my-10" />

        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex flex-col items-center gap-3 sm:items-start">
            <p className="text-xs text-muted-foreground">
              {t.rich("rights", {
                companyName: COMPANY_NAME,
                year: () => <CurrentYear />,
              })}
            </p>
            <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              {LEGAL_LINKS.map((item) => (
                <li key={item.key}>
                  <Link
                    href={navHref(item, locale)}
                    className="text-xs text-muted-foreground transition-colors hover:text-primary"
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col items-center gap-3 sm:items-end">
            <LanguageSwitcher />
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">
                {t("weAccept")}
              </span>
              <PaymentMethods />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
