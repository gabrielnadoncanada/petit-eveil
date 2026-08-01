import { LeafIcon, PackageIcon, ShieldCheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Logo } from "@/components/icons/logo";
import { Link } from "@/i18n/navigation";
import { SITE_NAME } from "@/lib/site";

const BENEFITS = [
  { icon: PackageIcon, key: "orders" },
  { icon: LeafIcon, key: "favourites" },
  { icon: ShieldCheckIcon, key: "checkout" },
] as const;

/**
 * Split layout shared by every signed-out account route: the form on the left,
 * a reassurance panel on the right.
 */
export function AccountShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const t = useTranslations("Account");

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:py-20 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="inline-block lg:hidden">
          <Logo />
          <span className="sr-only">{SITE_NAME}</span>
        </Link>

        <h1 className="mt-8 text-balance text-3xl lg:mt-0">{title}</h1>
        <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">
          {description}
        </p>

        <div className="mt-8">{children}</div>

        {footer ? (
          <div className="mt-8 border-t pt-6 text-sm text-muted-foreground">
            {footer}
          </div>
        ) : null}
      </div>

      <aside className="hidden rounded-2xl bg-secondary/50 p-10 lg:flex lg:flex-col lg:justify-center">
        <Logo />
        <p className="mt-6 max-w-sm text-pretty font-display text-2xl leading-snug">
          {t("shellQuote")}
        </p>

        <ul className="mt-10 flex flex-col gap-6">
          {BENEFITS.map((benefit) => (
            <li key={benefit.key} className="flex gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card">
                <benefit.icon
                  className="size-5 text-primary"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
              <div>
                <p className="font-medium">
                  {t(`benefits.${benefit.key}.title`)}
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                  {t(`benefits.${benefit.key}.description`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
