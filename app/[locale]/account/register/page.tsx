import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { AccountShell } from "@/components/account/account-shell";
import { RegisterForm } from "@/components/account/register-form";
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
  const t = await getTranslations({ locale, namespace: "Account.register" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/account/register", locale),
    robots: { index: false, follow: true },
  };
}

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Account.register");

  const link = (href: "/account/login" | "/terms-and-conditions" | "/privacy-policy") =>
    function LinkChunk(chunks: React.ReactNode) {
      return (
        <Link href={href} className="font-medium text-primary hover:underline">
          {chunks}
        </Link>
      );
    };

  return (
    <AccountShell
      title={t("title")}
      description={t("description")}
      footer={
        <p>
          {t.rich("footer", {
            login: link("/account/login"),
            terms: link("/terms-and-conditions"),
            privacy: link("/privacy-policy"),
          })}
        </p>
      }
    >
      <RegisterForm />
    </AccountShell>
  );
}
