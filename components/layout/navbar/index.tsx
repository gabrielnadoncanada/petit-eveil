import { UserIcon } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { Suspense } from "react";

import { CartSheet } from "@/components/cart/cart-sheet";
import { Logo } from "@/components/icons/logo";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { MobileMenu } from "@/components/layout/navbar/mobile-menu";
import { NavLinks } from "@/components/layout/navbar/nav-links";
import { SearchDialog } from "@/components/layout/navbar/search";
import { Button } from "@/components/ui/button";
import { localizeRawPath, navHref } from "@/lib/nav";
import { getMenu } from "@/lib/shopify";
import { MAIN_MENU, SITE_NAME } from "@/lib/site";

/** A menu entry once its label and href have been resolved for one locale. */
export type ResolvedNavItem = {
  title: string;
  href: string;
};

export async function Navbar() {
  const locale = await getLocale();
  const t = await getTranslations("Nav");
  const menu = await getMenu("next-js-frontend-header-menu");

  // A configured store owns its own menu, already translated by Shopify
  // Markets; without one we fall back to the local menu, whose labels come
  // from `messages/`.
  const items: ResolvedNavItem[] = menu.length
    ? menu.map((item) => ({
        title: item.title,
        href: localizeRawPath(item.path, locale),
      }))
    : MAIN_MENU.map((item) => ({
        title: t(item.key),
        href: navHref(item, locale),
      }));

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <nav
        className="mx-auto flex h-20 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8"
        aria-label={t("mainNavigation")}
      >
        <Suspense fallback={<div className="size-9 lg:hidden" />}>
          <MobileMenu menu={items} />
        </Suspense>

        <Link
          href={navHref({ key: "home", pathname: "/" }, locale)}
          className="shrink-0 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Logo />
          <span className="sr-only">
            {t("backHome", { siteName: SITE_NAME })}
          </span>
        </Link>

        <div className="flex flex-1 justify-center">
          <div className="hidden lg:block">
            <NavLinks menu={items} />
          </div>
        </div>

        <div className="flex items-center gap-0.5">
          <LanguageSwitcher className="hidden sm:inline-flex" />

          <Suspense fallback={<div className="size-9" />}>
            <SearchDialog />
          </Suspense>

          <Button
            variant="ghost"
            size="icon-lg"
            className="hidden rounded-full sm:inline-flex"
            nativeButton={false}
            render={
              <Link
                href={navHref({ key: "account", pathname: "/account" }, locale)}
              />
            }
          >
            <UserIcon className="size-5" />
            <span className="sr-only">{t("myAccount")}</span>
          </Button>

          <CartSheet />
        </div>
      </nav>
    </header>
  );
}
