"use client";

import { MenuIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";

import { Logo } from "@/components/icons/logo";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import type { ResolvedNavItem } from "@/components/layout/navbar";
import { InlineSearch } from "@/components/layout/navbar/search";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function MobileMenu({ menu }: { menu: ResolvedNavItem[] }) {
  return (
    <Suspense fallback={<MenuSheet menu={menu} pathname={null} />}>
      <ActiveMenuSheet menu={menu} />
    </Suspense>
  );
}

function ActiveMenuSheet({ menu }: { menu: ResolvedNavItem[] }) {
  // Reading the pathname on a dynamic route is per-request data — see
  // `nav-links.tsx`. Only the active mark waits for it.
  return <MenuSheet menu={menu} pathname={usePathname()} />;
}

function MenuSheet({
  menu,
  pathname,
}: {
  menu: ResolvedNavItem[];
  pathname: string | null;
}) {
  const t = useTranslations("Nav");
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="rounded-full lg:hidden"
          />
        }
      >
        <MenuIcon className="size-5" />
        <span className="sr-only">{t("openMenu")}</span>
      </SheetTrigger>
      <SheetContent side="left" className="w-[85vw] sm:max-w-sm">
        <SheetHeader className="border-b p-5">
          <SheetTitle className="sr-only">{t("mainMenu")}</SheetTitle>
          <Logo compact />
        </SheetHeader>

        <div className="px-5">
          <InlineSearch onSubmitted={() => setOpen(false)} />
        </div>

        <nav className="px-2 pb-6">
          <ul className="flex flex-col">
            {menu.map((item) => {
              const isActive =
                pathname !== null && pathname === item.href.split(/[?#]/)[0];

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "block rounded-lg px-3 py-3 font-display text-lg transition-colors hover:bg-accent",
                      isActive ? "text-primary" : "text-foreground"
                    )}
                  >
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto border-t p-5 sm:hidden">
          <LanguageSwitcher />
        </div>
      </SheetContent>
    </Sheet>
  );
}
