import createMiddleware from "next-intl/middleware";

import { routing } from "@/i18n/routing";

export default createMiddleware(routing);

export const config = {
  /**
   * Everything except API routes, Next internals, and any path carrying a file
   * extension — `/demo/tour-rose-1.svg`, `/favicon.ico`, `/sitemap.xml`,
   * `/robots.txt` must not be rewritten to a locale.
   */
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
