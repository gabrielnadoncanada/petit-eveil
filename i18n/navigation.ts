import { createNavigation } from "next-intl/navigation";

import { routing } from "./routing";

/**
 * Locale-aware replacements for `next/link` and `next/navigation`. Components
 * import `Link` from here, never from `next/link`, so that an href written as
 * the internal pathname (`/about`) resolves to `/a-propos` in French and
 * `/nosotros` in Spanish without any component knowing the mapping.
 */
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
