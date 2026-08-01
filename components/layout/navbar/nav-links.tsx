"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import type { ResolvedNavItem } from "@/components/layout/navbar";
import { cn } from "@/lib/utils";

/**
 * On a dynamic route the pathname is per-request data, so reading it would
 * hold back the prerender of every product and article page. The links
 * themselves are static; only the "you are here" mark waits.
 */
export function NavLinks({ menu }: { menu: ResolvedNavItem[] }) {
  return (
    <Suspense fallback={<NavList menu={menu} pathname={null} />}>
      <ActiveNavList menu={menu} />
    </Suspense>
  );
}

function ActiveNavList({ menu }: { menu: ResolvedNavItem[] }) {
  // `next/navigation` returns the visible path, prefix included — the same
  // shape as the hrefs the server already localised.
  const pathname = usePathname();

  return <NavList menu={menu} pathname={pathname} />;
}

function NavList({
  menu,
  pathname,
}: {
  menu: ResolvedNavItem[];
  pathname: string | null;
}) {
  return (
    <ul className="flex items-center gap-1">
      {menu.map((item) => {
        const target = item.href.split(/[?#]/)[0]!;
        const isHome = target === "/" || /^\/[a-z]{2}$/.test(target);
        const isActive =
          pathname !== null &&
          (isHome
            ? pathname === target
            : pathname === target || pathname.startsWith(`${target}/`));

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition-colors hover:text-primary",
                isActive ? "text-primary" : "text-foreground/80"
              )}
            >
              {item.title}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-primary transition-opacity",
                  isActive ? "opacity-100" : "opacity-0"
                )}
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
