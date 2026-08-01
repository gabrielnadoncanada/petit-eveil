import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { AccountShell } from "@/components/account/account-shell";
import { LoginForm } from "@/components/account/login-form";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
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
  const t = await getTranslations({ locale, namespace: "Account.login" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/account/login", locale),
    robots: { index: false, follow: true },
  };
}

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Account.login");

  return (
    <AccountShell
      title={t("title")}
      description={t("description")}
      footer={
        <p>
          {t.rich("footer", {
            register: (chunks) => (
              <Link
                href="/account/register"
                className="font-medium text-primary hover:underline"
              >
                {chunks}
              </Link>
            ),
            guest: (chunks) => (
              <Link
                href="/shop"
                className="font-medium text-primary hover:underline"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      }
    >
      <LoginForm />
    </AccountShell>
  );
}
