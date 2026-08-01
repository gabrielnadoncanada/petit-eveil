import { withContentCollections } from "@content-collections/next";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  /**
   * Partial prerendering: the shell of every page is built at compile time and
   * only what genuinely depends on the visitor — the cart — streams in behind a
   * Suspense boundary.
   */
  cacheComponents: true,
  /**
   * `/search` became `/shop` when the routes were translated — next-intl maps
   * `/a-propos` to `/about` on its own, but it cannot know about a segment we
   * renamed outright. Without this, the old URL fell through to the Shopify
   * catch-all page.
   */
  async redirects() {
    return [
      { source: "/search", destination: "/shop", permanent: true },
      {
        source: "/search/:collection",
        destination: "/shop/:collection",
        permanent: true,
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
        pathname: "/s/files/**",
      },
    ],
  },
};

export default withContentCollections(withNextIntl(nextConfig));
