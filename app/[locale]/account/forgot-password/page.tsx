import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { AccountShell } from "@/components/account/account-shell";
import { ForgotPasswordForm } from "@/components/account/forgot-password-form";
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
  const t = await getTranslations({
    locale,
    namespace: "Account.forgotPassword",
  });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/account/forgot-password", locale),
    robots: { index: false, follow: true },
  };
}

export default async function ForgotPasswordPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Account.forgotPassword");

  return (
    <AccountShell
      title={t("title")}
      description={t("description")}
      footer={
        <Link
          href="/account/login"
          className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          {t("backToLogin")}
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AccountShell>
  );
}
